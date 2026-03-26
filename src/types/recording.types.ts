export type RecordingStatus = 'idle' | 'recording' | 'paused' | 'stopped';

export interface RecordingSession {
  id: string;
  name: string;
  startedAt: Date | null;
  stoppedAt: Date | null;
  status: RecordingStatus;
  hasWebcam: boolean;
  savePath: string;
}

export interface ExportSettings {
  format: 'webm' | 'mp4';
  bitrate: number;
  savePath: string;
}