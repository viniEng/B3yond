// shared/components/home/InitiativesSection.tsx
import React, { useEffect, useState } from "react";
import { Box, Typography, Button, Grid, Paper, Skeleton } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { CategoryTag } from "../CategoryTag";
import {
  listarIniciativasRecentes,
  InitiativeListItem,
} from "../../../features/iniciativas/services/api";

export const InitiativesSection: React.FC = () => {
  const [items, setItems] = useState<InitiativeListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await listarIniciativasRecentes(4);
        setItems(r.items || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Box sx={{ backgroundColor: "#f8f8f8", p: 6 }}>
      <Typography variant="h5" fontWeight="bold" align="center">
        Últimas iniciativas
      </Typography>
      <Typography variant="body1" align="center" sx={{ color: "#777", mb: 4 }}>
        As iniciativas mais recentes em andamento
      </Typography>

      <Grid container spacing={3} justifyContent="center">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Grid item xs={12} md={5} key={i}>
                <Paper elevation={2} sx={{ p: 3 }}>
                  <Skeleton width={160} />
                  <Skeleton height={32} sx={{ mt: 1 }} />
                  <Skeleton height={56} />
                  <Skeleton width={200} />
                </Paper>
              </Grid>
            ))
          : items.map((ini) => {
              // Normaliza category (string | string[] | null) -> string[]
              const cats: string[] = Array.isArray(ini.category)
                ? ini.category
                : ini.category
                ? [ini.category]
                : [];

              return (
                <Grid item xs={12} md={5} key={ini.id}>
                  <Paper elevation={2} sx={{ p: 3 }}>
                    <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                      {ini.author?.name || "Nome do usuário"}
                    </Typography>
                    <Typography variant="h6" sx={{ mt: 1 }}>
                      {ini.title}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {ini.description || ""}
                    </Typography>

                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {cats.slice(0, 3).map((cat, i) => (
                        <CategoryTag key={`${ini.id}-cat-${i}`} label={cat} />
                      ))}
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
      </Grid>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <Button
          component={RouterLink}
          to="/iniciativas"
          variant="contained"
          sx={{ backgroundColor: "#FFD862", color: "#001769", fontWeight: "bold" }}
        >
          VER TODAS AS INICIATIVAS
        </Button>
      </Box>
    </Box>
  );
};
