// src/features/ideas/components/IdeiaCard.tsx
import { Avatar, Box, Card, CardContent, CardHeader, Chip, IconButton, Typography, Tooltip } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Link as RouterLink } from "react-router-dom";

type Props = {
  avatarUrl: string;
  name: string;
  username: string;
  title: string;
  description: string;
  category?: string | null;
  stats?: { replies?: number; reactions?: Record<string, number>; myReaction?: string | null };
  /** rota de destino para abrir a ideia (mostra a setinha quando presente) */
  to?: string;
};

export default function IdeiaCard({
  avatarUrl,
  name,
  username,
  title,
  description,
  category,
  stats,
  to,
}: Props) {
  return (
    <Card variant="outlined">
      <CardHeader
        avatar={<Avatar src={avatarUrl} alt={name} />}
        title={<Typography fontWeight={700}>{name}</Typography>}
        subheader={<Typography variant="body2" color="text.secondary">@{username}</Typography>}
        action={
          to ? (
            <Tooltip title="Abrir ideia">
              <IconButton
                edge="end"
                component={RouterLink}
                to={to}
                aria-label="Abrir ideia"
                size="large"
              >
                <ChevronRightIcon />
              </IconButton>
            </Tooltip>
          ) : null
        }
      />
      <CardContent>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          {title}
        </Typography>

        {!!description && (
          <Typography sx={{ whiteSpace: "pre-wrap" }} color="text.primary">
            {description}
          </Typography>
        )}

        <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          {category && <Chip label={category} variant="outlined" size="small" />}
          {stats && (
            <Typography variant="body2" color="text.secondary">
              {stats.replies ?? 0} comentários •{" "}
              {Object.values(stats.reactions ?? {}).reduce((a, b) => a + b, 0)} curtidas
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
