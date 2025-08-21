import { useEffect, useState } from "react";
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Link,
  Skeleton,
  Typography,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import AchievementCard from "../components/AchievementCard";
import { Achievement, obterMinhasConquistas } from "../services/api";

export default function MyAchievementsPage() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await obterMinhasConquistas();
        setItems(data ?? []);
      } catch (e) {
        // fallback suave se o endpoint ainda não estiver pronto
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const earned = items.filter((a) => a.achieved).length;

  return (
    <>
      {/* Faixa azul com breadcrumb e título */}
      <Box sx={{ bgcolor: "primary.main", color: "primary.contrastText", py: 3 }}>
        <Container maxWidth="lg">
          <Breadcrumbs
            aria-label="breadcrumb"
            sx={{
              color: "primary.contrastText",
              mb: 1,
              "& a": { color: "primary.contrastText", textDecoration: "none" },
            }}
          >
            <Link component={RouterLink} to="/app">Home</Link>
            <Typography color="inherit">Minha Conta</Typography>
          </Breadcrumbs>

          <Typography variant="h4" fontWeight={800}>
            Minhas conquistas
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            {loading ? (
              <Skeleton width={240} sx={{ bgcolor: "rgba(255,255,255,.35)" }} />
            ) : (
              `${earned} de ${items.length} conquistas obtidas`
            )}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
        <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
          Conquistas
        </Typography>

        <Grid container spacing={2}>
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                  <Skeleton variant="rounded" height={160} />
                </Grid>
              ))
            : items.map((a) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={a.key}>
                  <AchievementCard a={a} />
                </Grid>
              ))}
        </Grid>

        {!loading && items.length === 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography color="text.secondary">
              Nenhuma conquista encontrada ainda.
            </Typography>
          </Box>
        )}
      </Container>
    </>
  );
}
