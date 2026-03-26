import {Box, Chip, Typography} from "@mui/material";
import {useMemo} from "react";
import {
  STR_IDLE,
  STR_RECORD_WEBCAM,
  STR_RECORDING,
  STR_SCREEN,
  STR_START,
  STR_STOP,
  STR_STOP_WEBCAM,
  STR_TIME_PREFIX,
} from "../../../constants/index";
import {gapHalf, gapQuarter, gapStd} from "../../../styles/theme";
import {RecordingStatus} from "../../../types/recording.types";
import {formatDuration} from "../../../utils/format";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";

interface RecordingPanelProps
{
  status: RecordingStatus;
  seconds: number;
  onStart: () => void;
  onStop: () => void;
  startDisabled?: boolean;
  webcamStatus: RecordingStatus;
  onStartWebcam: () => void;
  onStopWebcam: () => void;
}

export default function RecordingPanel(props: RecordingPanelProps)
{
  const {
    status,
    seconds,
    onStart,
    onStop,
    startDisabled = false,
    webcamStatus,
    onStartWebcam,
    onStopWebcam,
  } = props;

  const isScreenRecording = status === "recording";
  const isWebcamRecording = webcamStatus === "recording";

  const styles = useMemo(() => ({
    panel: {
      flex: 1,
      display: "flex",
      flexDirection: "row" as const,
      alignItems: "center",
      justifyContent: "space-between",
      paddingLeft: px(gapStd),
      paddingRight: px(gapStd),
      gap: px(gapQuarter),
    },
    labelGroup: {
      display: "flex",
      alignItems: "center",
      gap: px(gapHalf),
    },
    chip: {
      bgcolor: isScreenRecording ? "error.main" : "#f0f0f0",
      color: isScreenRecording ? "#fff" : "text.secondary",
      height: px(18),
      fontSize: px(10),
      fontWeight: 600,
    },
    buttonGroup: {
      display: "flex",
      flexDirection: "row" as const,
      alignItems: "center",
      gap: px(gapHalf),
    },
    gap: {width: px(32), flexShrink: 0},
    timer: {
      fontVariantNumeric: "tabular-nums",
      color: isScreenRecording ? "error.main" : "text.disabled",
      fontWeight: 600,
      whiteSpace: "nowrap" as const,
    },
  }), [isScreenRecording]);

  return (
    <Box sx={styles.panel}>
      <Box sx={styles.labelGroup}>
        <Typography variant="subtitle2" fontWeight={700} color="text.primary">
          {STR_SCREEN}
        </Typography>
        <Chip label={isScreenRecording ? STR_RECORDING : STR_IDLE} size="small" sx={styles.chip} />
      </Box>

      <Box sx={styles.buttonGroup}>
        <AppButton
          label={isScreenRecording ? STR_STOP : STR_START}
          color={isScreenRecording ? "error" : "default"}
          disabled={!isScreenRecording && startDisabled}
          onClick={isScreenRecording ? onStop : onStart}
          size="small"
        />
        <Box sx={styles.gap} />
        <AppButton
          label={isWebcamRecording ? STR_STOP_WEBCAM : STR_RECORD_WEBCAM}
          color={isWebcamRecording ? "error" : "default"}
          disabled={!isScreenRecording}
          onClick={isWebcamRecording ? onStopWebcam : onStartWebcam}
          size="small"
        />
      </Box>

      <Typography variant="caption" sx={styles.timer}>
        {STR_TIME_PREFIX} {formatDuration(seconds)}
      </Typography>
    </Box>
  );
}