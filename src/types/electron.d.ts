import {ScreenSource} from "./media.types";

export interface ElectronAPI
{
  // Permissions
  requestOsPermissions: () => Promise<{camera: boolean; microphone: boolean; screen: boolean}>;
  checkScreenPermission: () => Promise<boolean>;
  openScreenSettings: () => Promise<void>;

  // Sources
  getSources: () => Promise<ScreenSource[]>;

  // File operations
  selectFolder: () => Promise<string | null>;
  saveRecording: (args: {
    screenBuffer: ArrayBuffer;
    webcamBuffer: ArrayBuffer | null;
    sessionName: string;
    savePath: string;
  }) => Promise<string>;
  saveToTemp: (args: {
    screenBuffer: ArrayBuffer;
    webcamBuffer: ArrayBuffer | null;
    sessionId: string;
  }) => Promise<string>;
  openFolder: (folderPath: string) => Promise<void>;

  // App lifecycle
  onBeforeClose: (callback: () => void) => void;
  confirmClose: () => Promise<void>;
}

declare global
{
  interface Window
  {
    electronAPI?: ElectronAPI;
  }
}