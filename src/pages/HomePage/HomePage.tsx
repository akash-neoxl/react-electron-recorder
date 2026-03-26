import {Alert, Box, Snackbar, Typography} from "@mui/material";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import AppButton from "../../components/atoms/Button/Button";
import RecordingPanel from "../../components/molecules/RecordingPanel/RecordingPanel";
import PermissionDialog from "../../components/organisms/PermissionDialog/PermissionDialog";
import RecordingComplete from "../../components/organisms/RecordingComplete/RecordingComplete";
import RecordLivePreview from "../../components/organisms/RecordLivePreview/RecordLivePreview";
import SaveDialog from "../../components/organisms/SaveDialog/SaveDialog";
import ScreenSelector from "../../components/organisms/ScreenSelector/ScreenSelector";
import WebcamPreview from "../../components/organisms/WebcamPreview/WebcamPreview";
import {
  FOOTER_HEIGHT,
  HEADER_HEIGHT,
  STR_APP_NAME,
  STR_CLOSE_SCREEN,
  STR_EMPTY_STATE,
  STR_RESELECT_SCREEN,
  STR_SELECT_SCREEN,
} from "../../constants/index";
import {useAppCtx} from "../../context/AppContext";
import {useMediaRecorder} from "../../hooks/useMediaRecorder";
import {useTimer} from "../../hooks/useTimer";
import {useWebcam} from "../../hooks/useWebcam";
import {gapHalf, gapStd} from "../../styles/theme";
import {ScreenSource} from "../../types/media.types";
import {RecordingStatus} from "../../types/recording.types";
import {generateUUID} from "../../utils/uuid";
import {px} from "../../utils/utilsPlus";

export default function HomePage()
{
  const {checking, allGranted, showDialog, closeDialog} = useAppCtx();
  const webcam = useWebcam();
  const screenTimer = useTimer();
  const webcamTimer = useTimer();
  const screenRecorder = useMediaRecorder();
  const webcamRecorder = useMediaRecorder();

  const [selectedSource, setSelectedSource] = useState<ScreenSource | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [screenStatus, setScreenStatus] = useState<RecordingStatus>("idle");
  const [webcamStatus, setWebcamStatus] = useState<RecordingStatus>("idle");
  const [webcamErrorOpen, setWebcamErrorOpen] = useState(false);

  // Refs so the before-close handler always sees the latest values without stale closures
  const screenStatusRef = useRef<RecordingStatus>("idle");
  const webcamStatusRef = useRef<RecordingStatus>("idle");
  const webcamBlobRef = useRef<Blob | null>(null);
  const sessionIdRef = useRef<string>(generateUUID());

  const setScreenStatusSynced = useCallback((s: RecordingStatus) =>
  {
    screenStatusRef.current = s;
    setScreenStatus(s);
  }, []);

  const setWebcamStatusSynced = useCallback((s: RecordingStatus) =>
  {
    webcamStatusRef.current = s;
    setWebcamStatus(s);
  }, []);

  // --- Permission dialog ---

  useEffect(() =>
  {
    if(!checking && !allGranted) showDialog(<PermissionDialog />);
  }, [checking, allGranted, showDialog]);

  // --- App close mid-recording: flush recordings to temp folder then confirm close ---

  useEffect(() =>
  {
    if(!window.electronAPI?.onBeforeClose) return;

    window.electronAPI.onBeforeClose(async () =>
    {
      const isScreenActive = screenStatusRef.current === "recording";
      const isWebcamActive = webcamStatusRef.current === "recording";

      // Nothing active — close immediately
      if(!isScreenActive && !isWebcamActive)
      {
        window.electronAPI?.confirmClose();
        return;
      }

      try
      {
        let webcamBlob: Blob | null = webcamBlobRef.current;
        if(isWebcamActive)
        {
          webcamBlob = await webcamRecorder.stop();
        }

        const screenBlob = isScreenActive
          ? await screenRecorder.stop()
          : new Blob([], {type: "video/webm"});

        const screenBuffer = await screenBlob.arrayBuffer();
        const webcamBuffer = webcamBlob ? await webcamBlob.arrayBuffer() : null;

        await window.electronAPI?.saveToTemp({
          screenBuffer,
          webcamBuffer,
          sessionId: sessionIdRef.current,
        });
      }
      catch
      {
        // Best-effort save — proceed with close even if save fails
      }
      finally
      {
        window.electronAPI?.confirmClose();
      }
    });
  }, [screenRecorder, webcamRecorder]);

  // --- Webcam track ended externally (device lost / permission revoked mid-recording) ---

  useEffect(() =>
  {
    webcam.setOnTrackEnded(() =>
    {
      if(webcamStatusRef.current === "recording")
      {
        // Stop recorder and store whatever was captured
        webcamRecorder.stop().then((blob) =>
        {
          webcamBlobRef.current = blob;
        });
        setWebcamStatusSynced("idle");
        webcamTimer.reset();
      }
      webcam.disable();
      setWebcamErrorOpen(true);
    });
  }, [webcam, webcamRecorder, webcamTimer, setWebcamStatusSynced]);

  // --- Screen source ---

  const acquireScreenStream = useCallback(async (source: ScreenSource) =>
  {
    setScreenStream((prev) =>
    {
      if(prev) prev.getTracks().forEach((t) => t.stop());
      return null;
    });
    const constraints: MediaStreamConstraints = {
      audio: false,
      video: {
        // @ts-ignore — Electron-specific chromeMediaSource constraint
        mandatory: {
          chromeMediaSource: "desktop",
          chromeMediaSourceId: source.id,
        },
      },
    };
    try
    {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setScreenStream(stream);
    }
    catch
    {
      setScreenStream(null);
    }
  }, []);

  const handleOpenSelector = useCallback(async () =>
  {
    if(window.electronAPI)
    {
      showDialog(
        <ScreenSelector
          onSelect={(source: ScreenSource) =>
          {
            setSelectedSource(source);
            closeDialog();
            acquireScreenStream(source);
          }}
          onClose={closeDialog}
        />
      );
      return;
    }

    // Browser: use the native screen-picker via getDisplayMedia
    try
    {
      const stream = await navigator.mediaDevices.getDisplayMedia({video: true, audio: false});

      setScreenStream((prev) =>
      {
        if(prev) prev.getTracks().forEach((t) => t.stop());
        return stream;
      });
      setSelectedSource({id: "browser-display", name: "Screen Share", thumbnailUrl: "", type: "screen"});

      // Clear preview when user clicks "Stop sharing" in the browser toolbar
      stream.getVideoTracks()[0]?.addEventListener("ended", () =>
      {
        setScreenStream((prev) =>
        {
          if(prev) prev.getTracks().forEach((t) => t.stop());
          return null;
        });
        setSelectedSource(null);
        setScreenStatusSynced("idle");
        screenTimer.reset();
      });
    }
    catch
    {
      // User cancelled the picker — do nothing
    }
  }, [showDialog, closeDialog, acquireScreenStream, screenTimer, setScreenStatusSynced]);

  const handleClearSelection = useCallback(() =>
  {
    setScreenStream((prev) =>
    {
      if(prev) prev.getTracks().forEach((t) => t.stop());
      return null;
    });
    setSelectedSource(null);
    setScreenStatusSynced("idle");
    screenTimer.reset();
  }, [screenTimer, setScreenStatusSynced]);

  // --- Screen recording ---

  const handleScreenStart = useCallback(() =>
  {
    if(!screenStream) return;
    sessionIdRef.current = generateUUID();
    webcamBlobRef.current = null;
    screenRecorder.start(screenStream);
    setScreenStatusSynced("recording");
    screenTimer.start();
  }, [screenStream, screenRecorder, screenTimer, setScreenStatusSynced]);

  const handleScreenStop = useCallback(async () =>
  {
    setScreenStatusSynced("idle");
    screenTimer.reset();

    let finalWebcamBlob: Blob | null = webcamBlobRef.current;
    if(webcamStatusRef.current === "recording")
    {
      setWebcamStatusSynced("idle");
      webcamTimer.reset();
      finalWebcamBlob = await webcamRecorder.stop();
      webcamBlobRef.current = finalWebcamBlob;
    }

    const screenBlob = await screenRecorder.stop();

    showDialog(
      <SaveDialog
        onSave={async (sessionName, savePath) =>
        {
          closeDialog();

          const screenBuffer = await screenBlob.arrayBuffer();
          const webcamBuffer = finalWebcamBlob
            ? await finalWebcamBlob.arrayBuffer()
            : null;

          try
          {
            const savedPath = await window.electronAPI!.saveRecording({
              screenBuffer,
              webcamBuffer,
              sessionName,
              savePath,
            });

            resetAll();

            showDialog(
              <RecordingComplete
                savedPath={savedPath}
                onOpenFolder={() => window.electronAPI?.openFolder(savedPath)}
                onNewRecording={closeDialog}
              />
            );
          }
          catch(err)
          {
            console.error("Save failed", err);
          }
        }}
        onCancel={closeDialog}
      />
    );
  }, [screenRecorder, webcamRecorder, screenTimer, webcamTimer, showDialog, closeDialog, setScreenStatusSynced, setWebcamStatusSynced]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Webcam recording ---

  const handleStartWebcam = useCallback(async () =>
  {
    const stream = await webcam.enable();
    if(!stream)
    {
      // error message is set inside useWebcam — surface it via snackbar
      setWebcamErrorOpen(true);
      return;
    }
    webcamRecorder.start(stream);
    setWebcamStatusSynced("recording");
    webcamTimer.start();
  }, [webcam, webcamRecorder, webcamTimer, setWebcamStatusSynced]);

  const handleStopWebcam = useCallback(async () =>
  {
    setWebcamStatusSynced("idle");
    webcamTimer.reset();
    const blob = await webcamRecorder.stop();
    webcamBlobRef.current = blob;
    webcam.disable();
  }, [webcamRecorder, webcamTimer, webcam, setWebcamStatusSynced]);

  // --- Reset all state ---

  const resetAll = useCallback(() =>
  {
    setScreenStream((prev) =>
    {
      if(prev) prev.getTracks().forEach((t) => t.stop());
      return null;
    });
    setSelectedSource(null);
    setScreenStatusSynced("idle");
    setWebcamStatusSynced("idle");
    screenTimer.reset();
    webcamTimer.reset();
    webcamBlobRef.current = null;
    sessionIdRef.current = generateUUID();
    webcam.disable();
  }, [screenTimer, webcamTimer, webcam, setScreenStatusSynced, setWebcamStatusSynced]);

  // --- Styles ---

  const styles = useMemo(() => ({
    root: {
      display: "flex",
      flexDirection: "column" as const,
      height: "100vh",
      backgroundColor: "#fff",
    },
    header: {
      height: px(HEADER_HEIGHT),
      display: "flex",
      alignItems: "center",
      paddingLeft: px(gapStd * 2),
      paddingRight: px(gapStd * 2),
      borderBottom: "1px solid #e0e0e0",
    },
    content: {
      flex: 1,
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      justifyContent: "center",
      gap: px(gapStd),
      position: "relative" as const,
      paddingBottom: px(FOOTER_HEIGHT + gapStd * 3),
    },
    footer: {
      position: "fixed" as const,
      bottom: px(gapStd * 2),
      left: "50%",
      transform: "translateX(-50%)",
      width: `calc(100% - ${px(gapStd * 4)})`,
      height: px(FOOTER_HEIGHT),
      display: "flex",
      alignItems: "stretch",
      border: "1px solid #e0e0e0",
      borderRadius: px(gapStd),
      backgroundColor: "#fff",
      boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
      overflow: "hidden",
      zIndex: 50,
    },
  }), []);

  if(!allGranted) return null;

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {STR_APP_NAME}
        </Typography>
      </Box>

      <Box sx={styles.content}>
        {screenStream && selectedSource ? (
          <>
            <RecordLivePreview stream={screenStream} sourceName={selectedSource.name} />
            <Box sx={{display: "flex", gap: px(gapHalf)}}>
              <AppButton
                label={STR_RESELECT_SCREEN}
                onClick={handleOpenSelector}
                disabled={screenStatus === "recording"}
              />
              <AppButton
                label={STR_CLOSE_SCREEN}
                variant="outlined"
                color="error"
                onClick={handleClearSelection}
                disabled={screenStatus === "recording"}
                size="small"
              />
            </Box>
          </>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary">
              {STR_EMPTY_STATE}
            </Typography>
            <AppButton label={STR_SELECT_SCREEN} onClick={handleOpenSelector} />
          </>
        )}

        <WebcamPreview stream={webcam.stream} enabled={webcam.enabled} />
      </Box>

      <Box sx={styles.footer}>
        <RecordingPanel
          status={screenStatus}
          seconds={screenTimer.seconds}
          onStart={handleScreenStart}
          onStop={handleScreenStop}
          startDisabled={!selectedSource || !screenStream}
          webcamStatus={webcamStatus}
          onStartWebcam={handleStartWebcam}
          onStopWebcam={handleStopWebcam}
        />
      </Box>

      {/* Webcam error snackbar */}
      <Snackbar
        open={webcamErrorOpen}
        autoHideDuration={4000}
        onClose={() => setWebcamErrorOpen(false)}
        anchorOrigin={{vertical: "bottom", horizontal: "center"}}
        sx={{bottom: px(FOOTER_HEIGHT + gapStd * 4)}}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setWebcamErrorOpen(false)}
          sx={{width: "100%"}}
        >
          {webcam.error ?? "Camera is unavailable."}
        </Alert>
      </Snackbar>
    </Box>
  );
}