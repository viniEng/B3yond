// shared/components/home/IdeasSection.tsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Button,
  Skeleton,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { Link as RouterLink } from "react-router-dom";
import {
  listarTopIdeias,
  TopIdea,
} from "../../../features/gamificacao/services/api";

export const IdeasSection: React.FC = () => {
  const [items, setItems] = useState<TopIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [start, setStart] = useState(0); // índice do primeiro card visível
  const visible = 3;

  useEffect(() => {
    (async () => {
      try {
        const top = await listarTopIdeias(12, 2); // pega mais e paginamos localmente
        setItems(top);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const slice = items.slice(start, start + visible);
  const canPrev = start > 0;
  const canNext = start + visible < items.length;

  const goPrev = () => canPrev && setStart((s) => Math.max(0, s - visible));
  const goNext = () =>
    canNext && setStart((s) => Math.min(items.length - visible, s + visible));

  return (
    <Box sx={{ backgroundColor: "#001769", color: "#fff", p: 6 }}>
      <Typography variant="h5" fontWeight="bold" align="center">
        Ideias mais relevantes
      </Typography>
      <Typography variant="body1" align="center" sx={{ opacity: 0.8, mb: 4 }}>
        As ideias mais curtidas do fórum da B3
      </Typography>

      <Box
        sx={{
          display: "flex",
          alignItems: "stretch",
          justifyContent: "center",
          gap: 2,
          minHeight: 260,
        }}
      >
        <IconButton sx={{ color: "#FFD862" }} onClick={goPrev} disabled={!canPrev}>
          <ArrowBackIosNewIcon />
        </IconButton>

        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Paper
                key={`sk-${i}`}
                sx={{ p: 3, bgcolor: "#172E7A", color: "#fff", width: 280, height: 240 }}
              >
                <Skeleton width="60%" />
                <Skeleton height={28} sx={{ mt: 1 }} />
                <Skeleton height={72} sx={{ mt: 1 }} />
                <Skeleton width="40%" sx={{ mt: 1 }} />
              </Paper>
            ))
          : (slice.length ? slice : items.slice(0, 3)).map((it, i) => (
              <Paper
                key={`${it.id}-${i}`}
                sx={{ p: 3, bgcolor: "#172E7A", color: "#fff", width: 280, height: 240 }}
              >
                <Typography variant="body2" fontWeight="bold">
                  {it.author.name || it.author.username || "Usuário"}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1 }} noWrap title={it.title}>
                  {it.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ mt: 1 }}
                  noWrap
                  title={it.description}
                >
                  {it.description}
                </Typography>
                <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                  <Typography variant="caption">{it.stats.likes} curtidas</Typography>
                  <Typography variant="caption">
                    {it.stats.comments} comentários
                  </Typography>
                </Box>
              </Paper>
            ))}

        <IconButton sx={{ color: "#FFD862" }} onClick={goNext} disabled={!canNext}>
          <ArrowForwardIosIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <Button
          component={RouterLink}
          to="/forum"
          variant="contained"
          sx={{ bgcolor: "#FFD862", color: "#001769", fontWeight: "bold" }}
        >
          VER TODAS AS IDEIAS
        </Button>
      </Box>
    </Box>
  );
};
