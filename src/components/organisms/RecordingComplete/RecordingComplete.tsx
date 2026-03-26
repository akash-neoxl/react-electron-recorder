import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import {Box, Dialog, DialogActions, DialogContent, DialogTitle, Typography} from "@mui/material";
import {STR_NEW_RECORDING, STR_OPEN_FOLDER, STR_RECORDING_SAVED} from "../../../constants/index";
import {gapHalf, gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";

interface RecordingCompleteProps
{
  savedPath: string;
  onOpenFolder: () => void;
  onNewRecording: () => void;
}

export default function RecordingComplete(props: RecordingCompleteProps)
{
  const {savedPath, onOpenFolder, onNewRecording} = props;

  const styles = {
    content: {
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      gap: px(gapStd),
      py: px(gapStd * 2),
      px: px(gapStd),
      textAlign: "center" as const,
    },
    icon: {fontSize: px(56), color: "success.main"},
    pathBox: {
      bgcolor: "#f5f5f5",
      borderRadius: px(gapHalf / 2),
      px: px(gapHalf),
      py: px(gapHalf / 2),
      width: "100%",
    },
    actions: {
      display: "flex",
      flexDirection: "column" as const,
      gap: px(gapHalf),
      px: px(gapStd),
      pb: px(gapStd),
      width: "100%",
    },
  };

  return (
    <Dialog open maxWidth="xs" fullWidth>
      <DialogTitle />
      <DialogContent sx={styles.content}>
        <CheckCircleOutlineIcon sx={styles.icon} />
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {STR_RECORDING_SAVED}
        </Typography>
        <Box sx={styles.pathBox}>
          <Typography variant="caption" color="text.secondary" sx={{wordBreak: "break-all"}}>
            {savedPath}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={styles.actions}>
        <AppButton label={STR_OPEN_FOLDER} onClick={onOpenFolder} fullWidth />
        <AppButton label={STR_NEW_RECORDING} variant="outlined" onClick={onNewRecording} fullWidth />
      </DialogActions>
    </Dialog>
  );
}