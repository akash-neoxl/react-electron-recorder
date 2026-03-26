"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const child_process_1 = require("child_process");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const ffmpeg_static_1 = __importDefault(require("ffmpeg-static"));
const fluent_ffmpeg_1 = __importDefault(require("fluent-ffmpeg"));
if (ffmpeg_static_1.default)
    fluent_ffmpeg_1.default.setFfmpegPath(ffmpeg_static_1.default);
const isDev = process.env.NODE_ENV === "development";
let mainWindow = null;
// Flag set before app.quit() so the close event doesn't intercept again
let isQuitting = false;
function createWindow() {
    const win = new electron_1.BrowserWindow({
        width: 1024,
        height: 768,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
        },
        titleBarStyle: "hiddenInset",
        frame: false,
        show: false,
    });
    mainWindow = win;
    if (isDev) {
        win.loadURL("http://localhost:3000");
        win.webContents.openDevTools();
    }
    else {
        win.loadFile(path.join(__dirname, "../build/index.html"));
    }
    win.once("ready-to-show", () => {
        win.show();
    });
    // Intercept close — ask renderer to flush any in-progress recording first.
    // Skip interception when we are already in the quit flow.
    win.on("close", (e) => {
        if (isQuitting)
            return;
        e.preventDefault();
        win.webContents.send("before-close");
    });
}
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on("activate", () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        electron_1.app.quit();
    }
});
// Reset all 3 OS permissions when the app quits so the next launch asks again
electron_1.app.on("before-quit", () => {
    if (process.platform !== "darwin")
        return;
    const services = ["Camera", "Microphone", "ScreenCapture"];
    for (const service of services) {
        try {
            (0, child_process_1.execSync)(`tccutil reset ${service}`, { timeout: 3000 });
        }
        catch {
            // Best-effort — do not block quit if tccutil fails
        }
    }
});
// IPC: renderer confirms safe to close → flush is done, now actually quit
electron_1.ipcMain.handle("confirm-close", () => {
    isQuitting = true;
    electron_1.app.quit();
});
// IPC: request camera + microphone via OS dialog; check screen status
electron_1.ipcMain.handle("request-os-permissions", async () => {
    if (process.platform !== "darwin") {
        // Windows / Linux do not use the same TCC permission system
        return { camera: true, microphone: true, screen: true };
    }
    const camera = await electron_1.systemPreferences.askForMediaAccess("camera");
    const microphone = await electron_1.systemPreferences.askForMediaAccess("microphone");
    const screenStatus = electron_1.systemPreferences.getMediaAccessStatus("screen");
    const screen = screenStatus === "granted";
    return { camera, microphone, screen };
});
// IPC: re-check screen permission (called when window regains focus)
electron_1.ipcMain.handle("check-screen-permission", () => {
    if (process.platform !== "darwin")
        return true;
    return electron_1.systemPreferences.getMediaAccessStatus("screen") === "granted";
});
// IPC: open macOS Screen Recording preferences so user can grant access
electron_1.ipcMain.handle("open-screen-settings", async () => {
    await electron_1.shell.openExternal("x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture");
});
// IPC: get available screen/window sources with thumbnails
electron_1.ipcMain.handle("get-sources", async () => {
    const sources = await electron_1.desktopCapturer.getSources({
        types: ["screen", "window"],
        thumbnailSize: { width: 320, height: 180 },
    });
    return sources.map((source) => ({
        id: source.id,
        name: source.name,
        thumbnailUrl: source.thumbnail.toDataURL(),
        type: source.id.startsWith("screen") ? "screen" : "window",
    }));
});
// IPC: open native folder picker dialog
electron_1.ipcMain.handle("select-folder", async (event) => {
    const win = electron_1.BrowserWindow.fromWebContents(event.sender);
    const result = await electron_1.dialog.showOpenDialog(win, {
        properties: ["openDirectory", "createDirectory"],
    });
    if (result.canceled || result.filePaths.length === 0)
        return null;
    return result.filePaths[0];
});
// Merge screen.webm (+ optional webcam.webm) into final.mp4 using ffmpeg
function mergeRecordings(sessionDir, hasWebcam) {
    return new Promise((resolve, reject) => {
        const screenPath = path.join(sessionDir, "screen.webm");
        const outputPath = path.join(sessionDir, "final.mp4");
        if (!hasWebcam) {
            // Convert screen only
            (0, fluent_ffmpeg_1.default)(screenPath)
                .outputOptions(["-c:v libx264", "-c:a aac", "-movflags +faststart"])
                .output(outputPath)
                .on("end", () => resolve())
                .on("error", reject)
                .run();
        }
        else {
            // Overlay webcam as picture-in-picture in bottom-right corner
            const webcamPath = path.join(sessionDir, "webcam.webm");
            (0, fluent_ffmpeg_1.default)()
                .input(screenPath)
                .input(webcamPath)
                .complexFilter([
                "[1:v]scale=iw/4:ih/4[pip]",
                "[0:v][pip]overlay=W-w-20:H-h-20[out]",
            ])
                .outputOptions([
                "-map [out]",
                "-map 0:a?",
                "-c:v libx264",
                "-c:a aac",
                "-movflags +faststart",
            ])
                .output(outputPath)
                .on("end", () => resolve())
                .on("error", reject)
                .run();
        }
    });
}
// IPC: save screen + webcam recordings to custom path
electron_1.ipcMain.handle("save-recording", async (_event, args) => {
    const { screenBuffer, webcamBuffer, sessionName, savePath } = args;
    const sessionDir = path.join(savePath, sessionName);
    fs.mkdirSync(sessionDir, { recursive: true });
    fs.writeFileSync(path.join(sessionDir, "screen.webm"), Buffer.from(screenBuffer));
    if (webcamBuffer) {
        fs.writeFileSync(path.join(sessionDir, "webcam.webm"), Buffer.from(webcamBuffer));
    }
    await mergeRecordings(sessionDir, !!webcamBuffer);
    return sessionDir;
});
// IPC: emergency save to temp folder when app is closed mid-recording
electron_1.ipcMain.handle("save-to-temp", async (_event, args) => {
    const { screenBuffer, webcamBuffer, sessionId } = args;
    const tempDir = path.join(electron_1.app.getPath("temp"), "RecorderApp", sessionId);
    fs.mkdirSync(tempDir, { recursive: true });
    fs.writeFileSync(path.join(tempDir, "screen.webm"), Buffer.from(screenBuffer));
    if (webcamBuffer) {
        fs.writeFileSync(path.join(tempDir, "webcam.webm"), Buffer.from(webcamBuffer));
    }
    return tempDir;
});
// IPC: open folder in Finder / File Explorer
electron_1.ipcMain.handle("open-folder", async (_event, folderPath) => {
    await electron_1.shell.openPath(folderPath);
});
