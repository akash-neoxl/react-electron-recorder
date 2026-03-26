// Wraps browser MediaDevices API

export const getScreenSources = async (): Promise<MediaStream> => {
  // TODO: implement – uses getDisplayMedia
  throw new Error('Not implemented');
};

export const getWebcamStream = async (deviceId?: string): Promise<MediaStream> => {
  // TODO: implement – uses getUserMedia
  throw new Error('Not implemented');
};

export const listWebcamDevices = async (): Promise<MediaDeviceInfo[]> => {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter((d) => d.kind === 'videoinput');
};
