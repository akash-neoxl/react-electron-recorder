import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import {Box, FormHelperText, Typography} from "@mui/material";
import {ReactNode, useMemo} from "react";
import {STR_GRANTED, STR_OPEN_SETTINGS, STR_PENDING} from "../../../constants/index";
import {gapHalf, gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";
import AppToggle from "../../atoms/Toggle/Toggle";

interface PermissionRowProps
{
  icon: ReactNode;
  title: string;
  description: string;
  granted: boolean;
  denied: boolean;
  errorText: string;
  onToggle?: () => void;
  onOpenSettings?: () => void;
}

export default function PermissionRow(props: PermissionRowProps)
{
  const {icon, title, description, granted, denied, errorText, onToggle, onOpenSettings} = props;

  const styles = useMemo(() => ({
    row: {
      display: "flex",
      alignItems: "flex-start",
      gap: px(gapStd),
      paddingTop: px(gapStd),
      paddingBottom: px(gapStd),
    },
    iconWrapper: {
      mt: 0.25,
      color: denied ? "error.main" : granted ? "success.main" : "text.secondary",
      display: "flex",
      alignItems: "center",
    },
    statusWrapper: {
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "flex-end",
      gap: px(gapHalf / 2),
      flexShrink: 0,
    },
    statusRow: {
      display: "flex",
      alignItems: "center",
      gap: px(gapHalf / 2),
    },
    statusText: {
      color: granted ? "success.main" : "text.disabled",
      fontWeight: 500,
    },
    statusIcon: {
      fontSize: px(18),
      color: granted ? "success.main" : "text.disabled",
    },
  }), [granted, denied]);

  return (
    <Box sx={styles.row}>
      {/* Left icon */}
      <Box sx={styles.iconWrapper}>
        {icon}
      </Box>

      {/* Title + description + error */}
      <Box sx={{flex: 1}}>
        <Typography variant="subtitle2" fontWeight={600} color="text.primary">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        {denied && (
          <FormHelperText error sx={{ml: 0}}>
            {errorText}
          </FormHelperText>
        )}
      </Box>

      {/* Right: toggle (if provided) OR status indicator + optional Open Settings */}
      <Box sx={styles.statusWrapper}>
        {onToggle ? (
          <AppToggle checked={granted} onChange={onToggle} />
        ) : (
          <>
            <Box sx={styles.statusRow}>
              {granted ? (
                <CheckCircleOutlinedIcon sx={styles.statusIcon} />
              ) : (
                <RadioButtonUncheckedIcon sx={styles.statusIcon} />
              )}
              <Typography variant="caption" sx={styles.statusText}>
                {granted ? STR_GRANTED : STR_PENDING}
              </Typography>
            </Box>

            {!granted && onOpenSettings && (
              <AppButton
                label={STR_OPEN_SETTINGS}
                size="small"
                onClick={onOpenSettings}
              />
            )}
          </>
        )}
      </Box>
    </Box>
  );
}