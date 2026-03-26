import {Switch} from "@mui/material";
import {useMemo} from "react";

interface AppToggleProps
{
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export default function AppToggle(props: AppToggleProps)
{
  const {
    checked,
    onChange,
    disabled = false,
  } = props;

  const sx = useMemo(() => ({
    "& .MuiSwitch-switchBase.Mui-checked": {color: "primary.main"},
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {backgroundColor: "primary.main"},
  }), []);

  return (
    <Switch
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      sx={sx}
    />
  );
}