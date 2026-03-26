import {Box} from "@mui/material";
import {useMemo} from "react";
import {HEADER_HEIGHT, WEBCAM_CIRCLE_SIZE} from "../../../constants/index";
import {gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";
import AppAvatar from "../../atoms/Avatar/Avatar";
import VideoPreview from "../../atoms/VideoPreview/VideoPreview";

interface WebcamPreviewProps
{
  stream: MediaStream | null;
  enabled: boolean;
}

export default function WebcamPreview(props: WebcamPreviewProps)
{
  const {stream, enabled} = props;

  const styles = useMemo(() => ({
    circle: {
      position: "fixed" as const,
      top: px(HEADER_HEIGHT + gapStd),
      right: px(gapStd),
      width: px(WEBCAM_CIRCLE_SIZE),
      height: px(WEBCAM_CIRCLE_SIZE),
      borderRadius: "50%",
      overflow: "hidden",
      border: `3px solid #6A89A7`,
      backgroundColor: "#f0f0f0",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
      boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
    },
  }), []);

  return (
    <Box sx={styles.circle}>
      {enabled && stream ? (
        <VideoPreview stream={stream} objectFit="cover" />
      ) : (
        <AppAvatar size={WEBCAM_CIRCLE_SIZE} iconSize={100} />
      )}
    </Box>
  );
}