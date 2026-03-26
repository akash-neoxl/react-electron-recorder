import DesktopWindowsOutlinedIcon from "@mui/icons-material/DesktopWindowsOutlined";
import WebAssetOutlinedIcon from "@mui/icons-material/WebAssetOutlined";
import {Box, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, Typography} from "@mui/material";
import {useEffect, useMemo, useState} from "react";
import {SELECTOR_CARD_HEIGHT, STR_CONFIRM, STR_NO_SCREENS, STR_SELECT_SCREEN} from "../../../constants/index";
import {gapHalf, gapStd} from "../../../styles/theme";
import {ScreenSource} from "../../../types/media.types";
import {px} from "../../../utils/utilsPlus";
import AppButton from "../../atoms/Button/Button";

interface ScreenSelectorProps
{
  onSelect: (source: ScreenSource) => void;
  onClose: () => void;
}

export default function ScreenSelector(props: ScreenSelectorProps)
{
  const {onSelect, onClose} = props;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sources, setSources] = useState<ScreenSource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() =>
  {
    if(window.electronAPI)
    {
      window.electronAPI.getSources()
        .then((electronSources) =>
        {
          setSources(electronSources);
          setLoading(false);
        })
        .catch(() =>
        {
          setSources([]);
          setLoading(false);
        });
    }
    else
    {
      setSources([]);
      setLoading(false);
    }
  }, []);

  const styles = useMemo(() => ({
    content: {pt: px(gapStd), minHeight: px(200)},
    loadingBox: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: px(200),
    },
    emptyBox: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: px(200),
      px: px(gapStd),
    },
    card: (isSelected: boolean) => ({
      border: `2px solid ${isSelected ? "#1a1a1a" : "#e8e8e8"}`,
      borderRadius: px(gapHalf),
      cursor: "pointer",
      overflow: "hidden",
      backgroundColor: isSelected ? "#f5f5f5" : "#fafafa",
      transition: "border-color 0.15s, background-color 0.15s",
      "&:hover": {borderColor: isSelected ? "#1a1a1a" : "#e0e0e0"},
    }),
    thumbnail: {
      height: px(SELECTOR_CARD_HEIGHT),
      backgroundColor: "#ebebeb",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    thumbnailImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover" as const,
    },
    cardLabel: {
      px: px(gapHalf),
      py: px(gapHalf / 2),
      borderTop: "1px solid #e8e8e8",
    },
    actions: {px: px(gapStd), py: px(gapHalf)},
  }), []);

  const handleConfirm = () =>
  {
    const source = sources.find((s) => s.id === selectedId);
    if(source) onSelect(source);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Typography variant="h6" fontWeight={700} color="text.primary">
          {STR_SELECT_SCREEN}
        </Typography>
      </DialogTitle>

      <DialogContent sx={styles.content}>
        {loading ? (
          <Box sx={styles.loadingBox}>
            <CircularProgress size={32} />
          </Box>
        ) : sources.length === 0 ? (
          <Box sx={styles.emptyBox}>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              {STR_NO_SCREENS}
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {sources.map((source) =>
            {
              const isSelected = source.id === selectedId;
              return (
                <Grid item xs={4} key={source.id}>
                  <Box sx={styles.card(isSelected)} onClick={() => setSelectedId(source.id)}>
                    <Box sx={styles.thumbnail}>
                      {source.thumbnailUrl ? (
                        <img src={source.thumbnailUrl} alt={source.name} style={styles.thumbnailImg} />
                      ) : source.type === "screen" ? (
                        <DesktopWindowsOutlinedIcon sx={{fontSize: px(40), color: "#e0e0e0"}} />
                      ) : (
                        <WebAssetOutlinedIcon sx={{fontSize: px(40), color: "#e0e0e0"}} />
                      )}
                    </Box>
                    <Box sx={styles.cardLabel}>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {source.name}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={styles.actions}>
        <AppButton label={STR_CONFIRM} disabled={!selectedId} onClick={handleConfirm} />
      </DialogActions>
    </Dialog>
  );
}
