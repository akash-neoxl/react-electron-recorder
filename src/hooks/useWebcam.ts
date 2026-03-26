import {useState, useCallback, useRef} from "react";

interface UseWebcamReturn
{
  stream: MediaStream | null;
  enabled: boolean;
  error: string | null;
  enable: () => Promise<MediaStream | null>;
  disable: () => void;
  setOnTrackEnded: (cb: (() => void) | null) => void;
}

export function useWebcam(): UseWebcamReturn
{
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onTrackEndedRef = useRef<(() => void) | null>(null);

  const setOnTrackEnded = useCallback((cb: (() => void) | null) =>
  {
    onTrackEndedRef.current = cb;
  }, []);

  const enable = useCallback(async (): Promise<MediaStream | null> =>
  {
    if(streamRef.current) return streamRef.current;
    try
    {
      const s = await navigator.mediaDevices.getUserMedia({video: true, audio: true});

      // Listen for any track ending externally (permission revoked or device lost)
      s.getTracks().forEach((track) =>
      {
        track.onended = () =>
        {
          onTrackEndedRef.current?.();
        };
      });

      streamRef.current = s;
      setStream(s);
      setEnabled(true);
      setError(null);
      return s;
    }
    catch(err: unknown)
    {
      const isDenied =
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");

      setError(isDenied ? "Camera access denied. Please allow camera permission." : "Camera is unavailable.");
      setEnabled(false);
      return null;
    }
  }, []);

  const disable = useCallback(() =>
  {
    if(streamRef.current)
    {
      streamRef.current.getTracks().forEach((t) =>
      {
        t.onended = null;
        t.stop();
      });
      streamRef.current = null;
    }
    setStream(null);
    setEnabled(false);
  }, []);

  return {stream, enabled, error, enable, disable, setOnTrackEnded};
}