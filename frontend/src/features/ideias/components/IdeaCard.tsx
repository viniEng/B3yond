import {
  Card,
  CardContent,
  Divider,
  Typography,
  Box,
  Button,
} from "@mui/material";
import { useState } from "react";
import { UserHeader } from '../../../shared/components/UserHeader';
import { TextContent } from '../../../shared/components/TextContent';
import CommentsSection from "./CommentsSection";

interface IdeaCardProps {
  id: number;
  user: { avatarUrl: string; name: string; username: string };
  content: { title: string; description: string };
  likes: number;
  comments: {
    id: number;
    user: { avatarUrl: string; name: string; username: string };
    content: { title: string; description: string };
  }[];
}

export default function IdeaCard({ user, content, likes, comments }: IdeaCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card sx={{ p: 3 } }>
      <CardContent>
        <UserHeader {...user} />
        <TextContent {...content} />
      </CardContent>

      <Divider />

      {/* Likes e comentários count */}
      <Box p={2} display="flex" justifyContent="flex-end">
        <Typography variant="body2">
          {likes} curtidas • {comments.length} comentários
        </Typography>
      </Box>

      <Divider />

      {/* Botões */}
      <Box display="flex" justifyContent="center" gap={20} p={2}>
        <Button 
          variant="text" 
          size="large"
          sx={{ color: "black", fontWeight: "bold", textTransform: "none" }}
        >
          X Gostei
        </Button>

        <Button
          variant="text"
          size="large"
          sx={{ color: "black", fontWeight: "bold", textTransform: "none" }}
          onClick={() => setExpanded(!expanded)}
        >
          X Comentar
        </Button>
      </Box>

      {expanded && <CommentsSection comments={comments} />}
    </Card>
  );
}
