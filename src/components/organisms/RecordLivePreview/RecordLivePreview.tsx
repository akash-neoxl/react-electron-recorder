import {useMemo} from "react";
import {Box, Typography} from "@mui/material";
import VideoPreview from "../../atoms/VideoPreview/VideoPreview";
import {gapHalf, gapStd} from "../../../styles/theme";
import {px} from "../../../utils/utilsPlus";

interface RecordLivePreviewProps
{
  stream: MediaStream;
  sourceName: string;
}

export default function RecordLivePreview(props: RecordLivePreviewProps)
{
  const {stream, sourceName} = props;

  const styles = useMemo(() => ({
    root: {
      width: "100%",
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      gap: px(gapHalf),
    },
    videoWrapper: {
      width: "100%",
      maxWidth: px(720),
      aspectRatio: "16/9",
      borderRadius: px(gapHalf),
      overflow: "hidden",
      border: "1px solid #e8e8e8",
      backgroundColor: "#000",
      pointerEvents: "none" as const,
    },
    label: {
      px: px(gapStd),
    },
  }), []);

  return (
    <Box sx={styles.root}>
      <Box sx={styles.videoWrapper}>
        <VideoPreview stream={stream} muted objectFit="contain" width="100%" height="100%" />
      </Box>
      <Typography variant="caption" color="text.secondary" sx={styles.label}>
        {sourceName}
      </Typography>
    </Box>
  );
}
