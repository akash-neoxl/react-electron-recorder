import {app, BrowserWindow, desktopCapturer, dialog, ipcMain, shell, systemPreferences} from "electron";
import {execSync} from "child_process";
import * as fs from "fs";
import * as path from "path";
import ffmpegStatic from "ffmpeg-static";
import Ffmpeg from "fluent-ffmpeg";

if(ffmpegStatic) Ffmpeg.setFfmpegPath(ffmpegStatic);

const isDev = process.env.NODE_ENV === "development";

let mainWindow: BrowserWindow | null = null;
// Flag set before app.quit() so the close event doesn't intercept again
let isQuitting = false;

function createWindow(): void
{
  const win = new BrowserWindow({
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

  if(isDev)
  {
    win.loadURL("http://localhost:3000");
    win.webContents.openDevTools();
  }
  else
  {
    win.loadFile(path.join(__dirname, "../build/index.html"));
  }

  win.once("ready-to-show", () =>
  {
    win.show();
  });

  // Intercept close — ask renderer to flush any in-progress recording first.
  // Skip interception when we are already in the quit flow.
  win.on("close", (e) =>
  {
    if(isQuitting) return;
    e.preventDefault();
    win.webContents.send("before-close");
  });
}

app.whenReady().then(() =>
{
  createWindow();

  app.on("activate", () =>
  {
    if(BrowserWindow.getAllWindows().length === 0)
    {
      createWindow();
    }
  });
});

app.on("window-all-closed", () =>
{
  if(process.platform !== "darwin")
  {
    app.quit();
  }
});

// Reset all 3 OS permissions when the app quits so the next launch asks again
app.on("before-quit", () =>
{
  if(process.platform !== "darwin") return;

  const services = ["Camera", "Microphone", "ScreenCapture"];
  for(const service of services)
  {
    try
    {
      execSync(`tccutil reset ${service}`, {timeout: 3000});
    }
    catch
    {
      // Best-effort — do not block quit if tccutil fails
    }
  }
});

// IPC: renderer confirms safe to close → flush is done, now actually quit
ipcMain.handle("confirm-close", () =>
{
  isQuitting = true;
  app.quit();
});

// IPC: request camera + microphone via OS dialog; check screen status
ipcMain.handle("request-os-permissions", async () =>
{
  if(process.platform !== "darwin")
  {
    // Windows / Linux do not use the same TCC permission system
    return {camera: true, microphone: true, screen: true};
  }

  const camera = await systemPreferences.askForMediaAccess("camera");
  const microphone = await systemPreferences.askForMediaAccess("microphone");
  const screenStatus = systemPreferences.getMediaAccessStatus("screen");
  const screen = screenStatus === "granted";

  return {camera, microphone, screen};
});

// IPC: re-check screen permission (called when window regains focus)
ipcMain.handle("check-screen-permission", () =>
{
  if(process.platform !== "darwin") return true;
  return systemPreferences.getMediaAccessStatus("screen") === "granted";
});

// IPC: open macOS Screen Recording preferences so user can grant access
ipcMain.handle("open-screen-settings", async () =>
{
  await shell.openExternal(
    "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture"
  );
});

// IPC: get available screen/window sources with thumbnails
ipcMain.handle("get-sources", async () =>
{
  const sources = await desktopCapturer.getSources({
    types: ["screen", "window"],
    thumbnailSize: {width: 320, height: 180},
  });

  return sources.map((source) => ({
    id: source.id,
    name: source.name,
    thumbnailUrl: source.thumbnail.toDataURL(),
    type: source.id.startsWith("screen") ? "screen" : "window",
  }));
});

// IPC: open native folder picker dialog
ipcMain.handle("select-folder", async (event) =>
{
  const win = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(win!, {
    properties: ["openDirectory", "createDirectory"],
  });

  if(result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

// Merge screen.webm (+ optional webcam.webm) into final.mp4 using ffmpeg
function mergeRecordings(sessionDir: string, hasWebcam: boolean): Promise<void>
{
  return new Promise((resolve, reject) =>
  {
    const screenPath = path.join(sessionDir, "screen.webm");
    const outputPath = path.join(sessionDir, "final.mp4");

    if(!hasWebcam)
    {
      // Convert screen only
      Ffmpeg(screenPath)
        .outputOptions(["-c:v libx264", "-c:a aac", "-movflags +faststart"])
        .output(outputPath)
        .on("end", () => resolve())
        .on("error", reject)
        .run();
    }
    else
    {
      // Overlay webcam as picture-in-picture in bottom-right corner
      const webcamPath = path.join(sessionDir, "webcam.webm");
      Ffmpeg()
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
ipcMain.handle(
  "save-recording",
  async (
    _event,
    args: {
      screenBuffer: ArrayBuffer;
      webcamBuffer: ArrayBuffer | null;
      sessionName: string;
      savePath: string;
    }
  ) =>
  {
    const {screenBuffer, webcamBuffer, sessionName, savePath} = args;
    const sessionDir = path.join(savePath, sessionName);

    fs.mkdirSync(sessionDir, {recursive: true});
    fs.writeFileSync(path.join(sessionDir, "screen.webm"), Buffer.from(screenBuffer));

    if(webcamBuffer)
    {
      fs.writeFileSync(path.join(sessionDir, "webcam.webm"), Buffer.from(webcamBuffer));
    }

    await mergeRecordings(sessionDir, !!webcamBuffer);

    return sessionDir;
  }
);

// IPC: emergency save to temp folder when app is closed mid-recording
ipcMain.handle(
  "save-to-temp",
  async (
    _event,
    args: {
      screenBuffer: ArrayBuffer;
      webcamBuffer: ArrayBuffer | null;
      sessionId: string;
    }
  ) =>
  {
    const {screenBuffer, webcamBuffer, sessionId} = args;
    const tempDir = path.join(app.getPath("temp"), "RecorderApp", sessionId);

    fs.mkdirSync(tempDir, {recursive: true});
    fs.writeFileSync(path.join(tempDir, "screen.webm"), Buffer.from(screenBuffer));

    if(webcamBuffer)
    {
      fs.writeFileSync(path.join(tempDir, "webcam.webm"), Buffer.from(webcamBuffer));
    }

    return tempDir;
  }
);

// IPC: open folder in Finder / File Explorer
ipcMain.handle("open-folder", async (_event, folderPath: string) =>
{
  await shell.openPath(folderPath);
});