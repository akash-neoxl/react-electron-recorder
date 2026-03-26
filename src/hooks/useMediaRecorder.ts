import {useRef, useCallback, useState} from "react";

interface UseMediaRecorderReturn
{
  start: (stream: MediaStream) => void;
  stop: () => Promise<Blob>;
  recording: boolean;
}

export function useMediaRecorder(): UseMediaRecorderReturn
{
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const resolveRef = useRef<((blob: Blob) => void) | null>(null);
  const [recording, setRecording] = useState(false);

  const start = useCallback((stream: MediaStream) =>
  {
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, {mimeType});

    recorder.ondataavailable = (e) =>
    {
      if(e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () =>
    {
      const blob = new Blob(chunksRef.current, {type: "video/webm"});
      chunksRef.current = [];
      resolveRef.current?.(blob);
      resolveRef.current = null;
      setRecording(false);
    };

    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
  }, []);

  const stop = useCallback((): Promise<Blob> =>
  {
    return new Promise((resolve) =>
    {
      if(!recorderRef.current)
      {
        resolve(new Blob([], {type: "video/webm"}));
        return;
      }
      resolveRef.current = resolve;
      recorderRef.current.stop();
      recorderRef.current = null;
    });
  }, []);

  return {start, stop, recording};
}
