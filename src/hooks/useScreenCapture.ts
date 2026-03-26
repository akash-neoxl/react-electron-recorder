import { useState, useCallback } from 'react';
import { ScreenSource } from '../types/media.types';

interface UseScreenCaptureReturn {
  sources: ScreenSource[];
  selectedSource: ScreenSource | null;
  stream: MediaStream | null;
  loading: boolean;
  error: string | null;
  fetchSources: () => Promise<void>;
  selectSource: (source: ScreenSource) => Promise<void>;
  stopStream: () => void;
}

export const useScreenCapture = (): UseScreenCaptureReturn => {
  const [sources, setSources] = useState<ScreenSource[]>([]);
  const [selectedSource, setSelectedSource] = useState<ScreenSource | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSources = useCallback(async () => {
    // TODO: implement
  }, []);

  const selectSource = useCallback(async (source: ScreenSource) => {
    // TODO: implement
  }, []);

  const stopStream = useCallback(() => {
    // TODO: implement
  }, []);

  return { sources, selectedSource, stream, loading, error, fetchSources, selectSource, stopStream };
};
