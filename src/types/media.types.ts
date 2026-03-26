export interface ScreenSource {
  id: string;
  name: string;
  thumbnailUrl: string;
  type: 'screen' | 'window';
}

export interface WebcamDevice {
  deviceId: string;
  label: string;
}

export interface MediaState {
  selectedSource: ScreenSource | null;
  webcamEnabled: boolean;
  webcamDeviceId: string | null;
  screenStream: MediaStream | null;
  webcamStream: MediaStream | null;
}