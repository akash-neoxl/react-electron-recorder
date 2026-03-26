import { useState, useCallback } from 'react';
import { RecordingSession, ExportSettings } from '../types/recording.types';

interface UseRecordingSessionReturn {
  session: RecordingSession | null;
  createSession: (hasWebcam: boolean) => RecordingSession;
  updateSessionName: (id: string, name: string) => void;
  finalizeSession: (id: string) => void;
}

export const useRecordingSession = (): UseRecordingSessionReturn => {
  const [session, setSession] = useState<RecordingSession | null>(null);

  const createSession = useCallback((hasWebcam: boolean): RecordingSession => {
    // TODO: implement – generate UUID, create folder path
    throw new Error('Not implemented');
  }, []);

  const updateSessionName = useCallback((id: string, name: string) => {
    // TODO: implement
  }, []);

  const finalizeSession = useCallback((id: string) => {
    // TODO: implement
  }, []);

  return { session, createSession, updateSessionName, finalizeSession };
};
