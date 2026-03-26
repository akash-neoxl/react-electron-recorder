import {contextBridge, ipcRenderer} from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  // Permissions
  requestOsPermissions: (): Promise<{camera: boolean; microphone: boolean; screen: boolean}> =>
    ipcRenderer.invoke("request-os-permissions"),

  checkScreenPermission: (): Promise<boolean> =>
    ipcRenderer.invoke("check-screen-permission"),

  openScreenSettings: (): Promise<void> =>
    ipcRenderer.invoke("open-screen-settings"),

  // Sources
  getSources: (): Promise<ElectronSource[]> =>
    ipcRenderer.invoke("get-sources"),

  // File operations
  selectFolder: (): Promise<string | null> =>
    ipcRenderer.invoke("select-folder"),

  saveRecording: (args: {
    screenBuffer: ArrayBuffer;
    webcamBuffer: ArrayBuffer | null;
    sessionName: string;
    savePath: string;
  }): Promise<string> =>
    ipcRenderer.invoke("save-recording", args),

  saveToTemp: (args: {
    screenBuffer: ArrayBuffer;
    webcamBuffer: ArrayBuffer | null;
    sessionId: string;
  }): Promise<string> =>
    ipcRenderer.invoke("save-to-temp", args),

  openFolder: (folderPath: string): Promise<void> =>
    ipcRenderer.invoke("open-folder", folderPath),

  // App lifecycle
  onBeforeClose: (callback: () => void): void =>
  {
    ipcRenderer.removeAllListeners("before-close");
    ipcRenderer.on("before-close", () => callback());
  },

  confirmClose: (): Promise<void> =>
    ipcRenderer.invoke("confirm-close"),
});

interface ElectronSource
{
  id: string;
  name: string;
  thumbnailUrl: string;
  type: "screen" | "window";
}