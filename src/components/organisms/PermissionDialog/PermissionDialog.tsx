import MicOutlinedIcon from "@mui/icons-material/MicOutlined";
import ScreenShareOutlinedIcon from "@mui/icons-material/ScreenShareOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import {Box, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Typography} from "@mui/material";
import {useMemo} from "react";
import {
  STR_ALLOW_PERMISSIONS,
  STR_CAMERA,
  STR_CAMERA_DESC,
  STR_CAMERA_ERROR,
  STR_CONTINUE,
  STR_MIC_DESC,
  STR_MIC_ERROR,
  STR_MICROPHONE,
  STR_PERMISSION_SUBTITLE,
  STR_SCREEN_DESC,
  STR_SCREEN_ERROR,
  STR_SCREEN_RECORDING,
} from "../../../constants/index";
import {useAppCtx} from "../../../context/AppContext";
import {gapHalf, gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";
import PermissionRow from "../../molecules/PermissionRow/PermissionRow";

export default function PermissionDialog()
{
  const {
    permissions,
    denied,
    checking,
    allGranted,
    toggleScreen,
    closeDialog,
  } = useAppCtx();

  const styles = useMemo(() => ({
    paper: {minHeight: px(370)},
    spinnerWrapper: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      py: px(gapStd / 4),
    },
    dialogContent: {px: px(gapStd), py: 0},
    actions: {px: px(gapStd), py: px(gapHalf)},
  }), []);

  if(checking)
  {
    return (
      <Dialog open maxWidth="sm" fullWidth PaperProps={{sx: styles.paper}}>
        <Box sx={styles.spinnerWrapper}>
          <CircularProgress sx={{color: "primary.dark"}} />
        </Box>
      </Dialog>
    );
  }

  return (
    <Dialog open maxWidth="sm" fullWidth disableEscapeKeyDown PaperProps={{sx: styles.paper}}>
      <DialogTitle>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {STR_ALLOW_PERMISSIONS}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{mt: 0.5}}>
          {STR_PERMISSION_SUBTITLE}
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={styles.dialogContent}>
        {/* Camera — auto-requested by OS on launch, status-only */}
        <PermissionRow
          icon={<VideocamOutlinedIcon />}
          title={STR_CAMERA}
          description={STR_CAMERA_DESC}
          granted={permissions.camera}
          denied={denied.camera}
          errorText={STR_CAMERA_ERROR}
        />
        <Divider />
        {/* Microphone — auto-requested by OS on launch, status-only */}
        <PermissionRow
          icon={<MicOutlinedIcon />}
          title={STR_MICROPHONE}
          description={STR_MIC_DESC}
          granted={permissions.microphone}
          denied={denied.microphone}
          errorText={STR_MIC_ERROR}
        />
        <Divider />
        {/* Screen — user confirms they have granted access via the toggle */}
        <PermissionRow
          icon={<ScreenShareOutlinedIcon />}
          title={STR_SCREEN_RECORDING}
          description={STR_SCREEN_DESC}
          granted={permissions.screen}
          denied={denied.screen}
          errorText={STR_SCREEN_ERROR}
          onToggle={() => toggleScreen(!permissions.screen)}
        />
      </DialogContent>

      <DialogActions sx={styles.actions}>
        <AppButton
          label={STR_CONTINUE}
          disabled={!allGranted}
          onClick={closeDialog}
        />
      </DialogActions>
    </Dialog>
  );
}