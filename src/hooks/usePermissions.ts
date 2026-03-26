import {useState, useEffect, useCallback} from "react";

// Only used in browser context — Electron uses OS state directly
const SCREEN_PERMISSION_KEY = "recorder_screen_permission_granted";

export interface PermissionState
{
  camera: boolean;
  microphone: boolean;
  screen: boolean;
}

export interface PermissionDeniedState
{
  camera: boolean;
  microphone: boolean;
  screen: boolean;
}

export interface UsePermissionsReturn
{
  permissions: PermissionState;
  denied: PermissionDeniedState;
  checking: boolean;
  allGranted: boolean;
  requestCamera: () => Promise<void>;
  requestMicrophone: () => Promise<void>;
  toggleScreen: (checked: boolean) => void;
}

export function usePermissions(): UsePermissionsReturn
{
  const [permissions, setPermissions] = useState<PermissionState>({
    camera: false,
    microphone: false,
    screen: false,
  });
  const [denied, setDenied] = useState<PermissionDeniedState>({
    camera: false,
    microphone: false,
    screen: false,
  });
  const [checking, setChecking] = useState(true);

  const allGranted = permissions.camera && permissions.microphone && permissions.screen;

  // Initial permission check
  useEffect(() =>
  {
    async function init()
    {
      if(window.electronAPI?.requestOsPermissions)
      {
        // Electron: trigger real OS permission dialogs for camera + microphone.
        // Screen recording status is read from macOS TCC directly.
        try
        {
          const result = await window.electronAPI.requestOsPermissions();
          setPermissions({
            camera: result.camera,
            microphone: result.microphone,
            screen: result.screen,
          });
          setDenied({
            camera: !result.camera,
            microphone: !result.microphone,
            screen: false, // screen denial is surfaced via the toggle row, not here
          });
        }
        catch
        {
          // Leave all as false — permission dialog will show
        }
        finally
        {
          setChecking(false);
        }
        return;
      }

      // Browser fallback: use navigator.permissions API + localStorage for screen
      try
      {
        const [cameraResult, micResult] = await Promise.all([
          navigator.permissions.query({name: "camera" as PermissionName}),
          navigator.permissions.query({name: "microphone" as PermissionName}),
        ]);
        const screenGranted = localStorage.getItem(SCREEN_PERMISSION_KEY) === "true";

        setPermissions({
          camera: cameraResult.state === "granted",
          microphone: micResult.state === "granted",
          screen: screenGranted,
        });
      }
      catch
      {
        const screenGranted = localStorage.getItem(SCREEN_PERMISSION_KEY) === "true";
        setPermissions((prev) => ({...prev, screen: screenGranted}));
      }
      finally
      {
        setChecking(false);
      }
    }

    init();
  }, []);

  // Re-check screen permission when window regains focus.
  // The user may have just granted access in System Preferences.
  useEffect(() =>
  {
    if(!window.electronAPI?.checkScreenPermission) return;

    async function recheckScreen()
    {
      const granted = await window.electronAPI!.checkScreenPermission!();
      if(granted)
      {
        setPermissions((prev) => ({...prev, screen: true}));
        setDenied((prev) => ({...prev, screen: false}));
      }
    }

    window.addEventListener("focus", recheckScreen);
    return () => window.removeEventListener("focus", recheckScreen);
  }, []);

  const requestCamera = useCallback(async () =>
  {
    try
    {
      const stream = await navigator.mediaDevices.getUserMedia({video: true});
      stream.getTracks().forEach((t) => t.stop());
      setPermissions((prev) => ({...prev, camera: true}));
      setDenied((prev) => ({...prev, camera: false}));
    }
    catch
    {
      setPermissions((prev) => ({...prev, camera: false}));
      setDenied((prev) => ({...prev, camera: true}));
    }
  }, []);

  const requestMicrophone = useCallback(async () =>
  {
    try
    {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      stream.getTracks().forEach((t) => t.stop());
      setPermissions((prev) => ({...prev, microphone: true}));
      setDenied((prev) => ({...prev, microphone: false}));
    }
    catch
    {
      setPermissions((prev) => ({...prev, microphone: false}));
      setDenied((prev) => ({...prev, microphone: true}));
    }
  }, []);

  const toggleScreen = useCallback((checked: boolean) =>
  {
    if(checked)
    {
      setPermissions((prev) => ({...prev, screen: true}));
      setDenied((prev) => ({...prev, screen: false}));
      if(!window.electronAPI) localStorage.setItem(SCREEN_PERMISSION_KEY, "true");
    }
    else
    {
      setPermissions((prev) => ({...prev, screen: false}));
      if(!window.electronAPI) localStorage.removeItem(SCREEN_PERMISSION_KEY);
    }
  }, []);

  return {permissions, denied, checking, allGranted, requestCamera, requestMicrophone, toggleScreen};
}