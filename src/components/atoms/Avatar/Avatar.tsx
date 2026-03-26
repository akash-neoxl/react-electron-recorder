import PersonIcon from "@mui/icons-material/Person";
import {Avatar as MuiAvatar} from "@mui/material";
import {useMemo} from "react";
import {px} from "../../../utils/utilsPlus";

interface AppAvatarProps
{
  size?: number;
  iconSize?: number;
}

export default function AppAvatar(props: AppAvatarProps)
{
  const {
    size = 200,
    iconSize = 100,
  } = props;

  const sx = useMemo(() => ({
    width: px(size),
    height: px(size),
    bgcolor: "primary.light",
  }), [size]);

  return (
    <MuiAvatar sx={sx}>
      <PersonIcon sx={{fontSize: px(iconSize)}} />
    </MuiAvatar>
  );
}