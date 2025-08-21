import {
    Box,
    Card,
    CardContent,
    Chip,
    LinearProgress,
    Typography,
  } from "@mui/material";
  import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
  import LightbulbIcon from "@mui/icons-material/Lightbulb";
  import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
  import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
  import TaskAltIcon from "@mui/icons-material/TaskAlt";
  import type { Achievement } from "../services/api";
  
  function pickIcon(a?: Achievement) {
    const key = (a?.icon || a?.key || "").toLowerCase();
    if (key.includes("idea") || key.includes("ideia")) return <LightbulbIcon fontSize="large" />;
    if (key.includes("comment") || key.includes("coment")) return <ChatBubbleOutlineIcon fontSize="large" />;
    if (key.includes("react") || key.includes("like") || key.includes("curt")) return <ThumbUpAltOutlinedIcon fontSize="large" />;
    if (key.includes("init") || key.includes("proposta")) return <TaskAltIcon fontSize="large" />;
    return <EmojiEventsIcon fontSize="large" />;
  }
  
  export default function AchievementCard({ a }: { a: Achievement }) {
    const locked = !a.achieved;
    const progressPct =
      a.progress?.target && a.progress.target > 0
        ? Math.min(100, Math.round((100 * (a.progress?.current ?? 0)) / a.progress.target))
        : undefined;
  
    return (
      <Card
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid",
          borderColor: locked ? "warning.light" : "divider",
          bgcolor: locked ? "warning.50" : "background.paper",
          p: 1,
          height: "100%",
        }}
      >
        <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                bgcolor: locked ? "grey.200" : "primary.main",
                color: locked ? "text.secondary" : "primary.contrastText",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
              aria-hidden
            >
              {pickIcon(a)}
            </Box>
  
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={700} noWrap title={a.title}>
                {a.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {a.description}
              </Typography>
            </Box>
          </Box>
  
          {a.achieved ? (
            <Chip
              size="small"
              color="success"
              label={
                a.achievedAt
                  ? `Conquistado em ${new Date(a.achievedAt).toLocaleDateString()}`
                  : "Conquistado"
              }
              sx={{ alignSelf: "flex-start", mt: 0.5 }}
            />
          ) : (
            <Box sx={{ mt: 0.5 }}>
              {typeof progressPct === "number" && (
                <>
                  <LinearProgress
                    variant="determinate"
                    value={progressPct}
                    sx={{ height: 8, borderRadius: 999 }}
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    Progresso: {a.progress?.current ?? 0}/{a.progress?.target ?? 1}
                  </Typography>
                </>
              )}
              {!a.progress && (
                <Chip
                  size="small"
                  color="warning"
                  label="Bloqueado"
                  sx={{ alignSelf: "flex-start" }}
                />
              )}
            </Box>
          )}
        </CardContent>
      </Card>
    );
  }
  