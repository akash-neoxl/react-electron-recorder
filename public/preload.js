"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld("electronAPI", {
    // Permissions
    requestOsPermissions: () => electron_1.ipcRenderer.invoke("request-os-permissions"),
    checkScreenPermission: () => electron_1.ipcRenderer.invoke("check-screen-permission"),
    openScreenSettings: () => electron_1.ipcRenderer.invoke("open-screen-settings"),
    // Sources
    getSources: () => electron_1.ipcRenderer.invoke("get-sources"),
    // File operations
    selectFolder: () => electron_1.ipcRenderer.invoke("select-folder"),
    saveRecording: (args) => electron_1.ipcRenderer.invoke("save-recording", args),
    saveToTemp: (args) => electron_1.ipcRenderer.invoke("save-to-temp", args),
    openFolder: (folderPath) => electron_1.ipcRenderer.invoke("open-folder", folderPath),
    // App lifecycle
    onBeforeClose: (callback) => {
        electron_1.ipcRenderer.removeAllListeners("before-close");
        electron_1.ipcRenderer.on("before-close", () => callback());
    },
    confirmClose: () => electron_1.ipcRenderer.invoke("confirm-close"),
});
