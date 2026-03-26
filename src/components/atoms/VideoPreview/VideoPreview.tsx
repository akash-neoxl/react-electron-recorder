import { useRef, useEffect } from 'react';

interface VideoPreviewProps {
  stream: MediaStream | null;
  muted?: boolean;
  width?: number | string;
  height?: number | string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

export default function VideoPreview(props: VideoPreviewProps) {
  const { stream, muted = true, width = '100%', height = '100%', objectFit = 'cover' } = props;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      muted={muted}
      width={width}
      height={height}
      style={{ objectFit, display: 'block' }}
    />
  );
}
