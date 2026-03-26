import { createContext, useContext, useState, ReactNode } from 'react';
import { RecordingSession, ExportSettings } from '../types/recording.types';
import { MediaState } from '../types/media.types';

interface RecordingContextValue {
  session: RecordingSession | null;
  mediaState: MediaState;
  exportSettings: ExportSettings;
  setSession: (session: RecordingSession | null) => void;
  setMediaState: (state: Partial<MediaState>) => void;
  setExportSettings: (settings: Partial<ExportSettings>) => void;
}

const defaultMediaState: MediaState = {
  selectedSource: null,
  webcamEnabled: false,
  webcamDeviceId: null,
  screenStream: null,
  webcamStream: null,
};

const defaultExportSettings: ExportSettings = {
  format: 'webm',
  bitrate: 2500000,
  savePath: '',
};

const RecordingContext = createContext<RecordingContextValue | undefined>(undefined);

interface RecordingProviderProps {
  children: ReactNode;
}

export function RecordingProvider(props: RecordingProviderProps) {
  const { children } = props;
  const [session, setSession] = useState<RecordingSession | null>(null);
  const [mediaState, setMediaStateInternal] = useState<MediaState>(defaultMediaState);
  const [exportSettings, setExportSettingsInternal] = useState<ExportSettings>(defaultExportSettings);

  const setMediaState = (partial: Partial<MediaState>) =>
    setMediaStateInternal((prev) => ({ ...prev, ...partial }));

  const setExportSettings = (partial: Partial<ExportSettings>) =>
    setExportSettingsInternal((prev) => ({ ...prev, ...partial }));

  return (
    <RecordingContext.Provider value={{ session, mediaState, exportSettings, setSession, setMediaState, setExportSettings }}>
      {children}
    </RecordingContext.Provider>
  );
}

export function useRecordingContext(): RecordingContextValue {
  const ctx = useContext(RecordingContext);
  if (!ctx) throw new Error('useRecordingContext must be used inside RecordingProvider');
  return ctx;
}
