// src/features/ideas/components/IdeaCard.tsx
import { Card, CardContent, Box, IconButton, Typography } from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { UserHeader } from "../../../shared/components/UserHeader";
import { CategoryTag } from "../../../shared/components/CategoryTag";
import { TextContent } from "../../../shared/components/TextContent";

type Props = {
  avatarUrl?: string | null;
  name?: string | null;
  username?: string | null;
  title: string;
  description: string;
  category: string | null;
  stats?: { replies: number; reactions: Record<string, number> };
  onClick?: () => void;
};

export default function IdeaCard({
  avatarUrl, name, username, title, description, category, stats, onClick
}: Props) {
  const reactionsCount = stats ? Object.values(stats.reactions || {}).reduce((a,b) => a + (b || 0), 0) : 0;

  return (
    <Card onClick={onClick} sx={{ display: 'flex', alignItems: 'center', p: 2, cursor: 'pointer', boxShadow: 2 }}>
      <CardContent sx={{ flex: 1 }}>
        <UserHeader avatarUrl={avatarUrl || undefined} name={name || "—"} username={username || "—"} />
        <TextContent title={title} description={description} />
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
          {category ? <CategoryTag label={category} /> : null}
        </Box>

        {/* rodapé resumo */}
        <Box sx={{ display: 'flex', gap: 3, mt: 2, color: 'text.secondary', fontSize: 14 }}>
          <span>{reactionsCount} curtidas</span>
          <span>•</span>
          <span>{stats?.replies ?? 0} comentários</span>
        </Box>
      </CardContent>

      <Box sx={{ display: 'flex', alignItems: 'center', pr: 1 }}>
        <IconButton edge="end"><ArrowForwardIosIcon fontSize="small" /></IconButton>
      </Box>
    </Card>
  );
}
