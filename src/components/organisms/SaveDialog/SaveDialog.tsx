import {Box, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography} from "@mui/material";
import {useState, useCallback} from "react";
import {
  STR_CANCEL,
  STR_CHOOSE_FOLDER,
  STR_FORMAT_LABEL,
  STR_FORMAT_VALUE,
  STR_NO_FOLDER_SELECTED,
  STR_SAVE,
  STR_SAVE_RECORDING,
  STR_SAVING,
  STR_SESSION_NAME,
} from "../../../constants/index";
import {gapHalf, gapStd} from "../../../styles/theme";
import {generateUUID} from "../../../utils/uuid";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";

interface SaveDialogProps
{
  onSave: (sessionName: string, savePath: string) => Promise<void>;
  onCancel: () => void;
}

const defaultSessionName = generateUUID();

export default function SaveDialog(props: SaveDialogProps)
{
  const {onSave, onCancel} = props;
  const [sessionName, setSessionName] = useState(defaultSessionName);
  const [savePath, setSavePath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleChooseFolder = useCallback(async () =>
  {
    if(window.electronAPI?.selectFolder)
    {
      const folder = await window.electronAPI.selectFolder();
      if(folder) setSavePath(folder);
    }
  }, []);

  const handleSave = useCallback(async () =>
  {
    if(!savePath) return;
    const name = sessionName.trim() || defaultSessionName;
    setSaving(true);
    await onSave(name, savePath);
    setSaving(false);
  }, [onSave, sessionName, savePath]);

  const styles = {
    content: {
      display: "flex",
      flexDirection: "column" as const,
      gap: px(gapStd),
      pt: px(gapStd),
    },
    folderRow: {
      display: "flex",
      alignItems: "center",
      gap: px(gapHalf),
    },
    folderPath: {
      flex: 1,
      bgcolor: "#f5f5f5",
      borderRadius: px(gapHalf / 2),
      px: px(gapHalf),
      py: px(gapHalf / 2),
      overflow: "hidden",
    },
    formatRow: {
      display: "flex",
      alignItems: "center",
      gap: px(gapHalf),
    },
    actions: {px: px(gapStd), py: px(gapHalf), gap: px(gapHalf)},
  };

  return (
    <Dialog open onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {STR_SAVE_RECORDING}
        </Typography>
      </DialogTitle>

      <DialogContent sx={styles.content}>
        <TextField
          label={STR_SESSION_NAME}
          value={sessionName}
          onChange={(e) => setSessionName(e.target.value)}
          size="small"
          fullWidth
          autoFocus
          inputProps={{maxLength: 80}}
        />

        <Box>
          <Typography variant="caption" color="text.secondary" sx={{mb: px(gapHalf / 2), display: "block"}}>
            Save Location
          </Typography>
          <Box sx={styles.folderRow}>
            <AppButton label={STR_CHOOSE_FOLDER} onClick={handleChooseFolder} size="small" />
            <Box sx={styles.folderPath}>
              <Typography variant="caption" color={savePath ? "text.primary" : "text.disabled"} noWrap>
                {savePath ?? STR_NO_FOLDER_SELECTED}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={styles.formatRow}>
          <Typography variant="caption" color="text.secondary">
            {STR_FORMAT_LABEL}:
          </Typography>
          <Typography variant="caption" fontWeight={600} color="text.primary">
            {STR_FORMAT_VALUE}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={styles.actions}>
        <AppButton label={STR_CANCEL} variant="outlined" onClick={onCancel} disabled={saving} size="small" />
        <AppButton
          label={saving ? STR_SAVING : STR_SAVE}
          disabled={!savePath || saving}
          onClick={handleSave}
          size="small"
        />
      </DialogActions>
    </Dialog>
  );
}