import {Button as MuiButton} from "@mui/material";
import {useMemo} from "react";
import {gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";

interface AppButtonProps
{
  label: string;
  onClick?: () => void;
  variant?: "primary" | "outlined";
  color?: "default" | "error";
  disabled?: boolean;
  size?: "small" | "medium" | "large";
  fullWidth?: boolean;
}

export default function AppButton(props: AppButtonProps)
{
  const {
    label,
    onClick,
    variant = "primary",
    color = "default",
    disabled = false,
    size = "medium",
    fullWidth = false,
  } = props;

  const isPrimary = variant === "primary";
  const isError = color === "error";

  const sx = useMemo(() =>
  {
    if(isPrimary)
    {
      return {
        px: px(gapStd),
        bgcolor: isError ? "error.main" : "primary.dark",
        "&:hover": {bgcolor: isError ? "error.dark" : "primary.main"},
        "&.Mui-disabled": {bgcolor: "action.disabledBackground"},
      };
    }
    // outlined
    if(isError)
    {
      return {px: px(gapStd)};
    }
    return {px: px(gapStd)};
  }, [isPrimary, isError]);

  return (
    <MuiButton
      variant={isPrimary ? "contained" : "outlined"}
      color={isError ? "error" : "primary"}
      disabled={disabled}
      onClick={onClick}
      size={size}
      fullWidth={fullWidth}
      sx={sx}
    >
      {label}
    </MuiButton>
  );
}