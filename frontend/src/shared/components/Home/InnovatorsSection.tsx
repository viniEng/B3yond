// shared/components/home/InnovatorsSection.tsx
import React, { useEffect, useState } from "react";
import { Box, Typography, Paper, Avatar, Skeleton } from "@mui/material";
import {
  listarRankingContribuicoes,
  RankingItem,
} from "../../../features/gamificacao/services/api";

const cores = ["#FFFACD", "#D3D3D3", "#FFDAB9", "#ffffff", "#ffffff"];

export const InnovatorsSection: React.FC = () => {
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await listarRankingContribuicoes(5);
        setRanking(r.ranking ?? []);
      } catch {
        setRanking([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Box
      sx={{
        p: 6,
        background: "url(/grafico-bg.png)",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Typography variant="h5" fontWeight="bold" align="center" color="white">
        Funcionários mais Inovadores
      </Typography>
      <Typography variant="body1" align="center" sx={{ opacity: 0.8, color: "#fff", mb: 4 }}>
        Os funcionários mais engajados na área de Inovação da B3
      </Typography>

      {loading
        ? Array.from({ length: 5 }).map((_, i) => (
            <Paper key={`sk-${i}`} sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1, p: 2, bgcolor: cores[i] }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "50%" }}>
                <Skeleton width={20} />
                <Skeleton variant="circular" width={32} height={32} />
                <Skeleton width="60%" />
              </Box>
              <Box sx={{ display: "flex", gap: 3 }}>
                <Skeleton width={80} />
                <Skeleton width={120} />
                <Skeleton width={80} />
                <Skeleton width={110} />
              </Box>
            </Paper>
          ))
        : ranking.map((user, i) => (
            <Paper
              key={user.userId}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: cores[i] || "#fff",
                mb: 1,
                p: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="h6">{i + 1}</Typography>
                <Avatar src={user.avatarUrl || undefined} />
                <Box>
                  <Typography fontWeight="bold">{user.name || "Usuário"}</Typography>
                  <Typography variant="body2">
                    {user.username ? `@${user.username}` : ""}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 3 }}>
                <Typography variant="body2">{user.points} Contribuições</Typography>
                <Typography variant="body2">{user.breakdown.comments} Comentários</Typography>
                <Typography variant="body2">{user.breakdown.ideas} Ideias</Typography>
                <Typography variant="body2">{user.breakdown.initiatives} Iniciativas</Typography>
              </Box>
            </Paper>
          ))}
    </Box>
  );
};
