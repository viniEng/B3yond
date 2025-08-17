import {
  Box,
  Typography,
  IconButton ,
  Avatar,
  TextField,
  CardContent,
} from "@mui/material";
import { UserHeader } from '../../../shared/components/UserHeader';
import { TextContent } from '../../../shared/components/TextContent';
import { useState } from "react";
import SendIcon from "@mui/icons-material/Send";

interface Comment {
  id: number;
  user: { avatarUrl: string; name: string; username: string };
  content: { title: string; description: string };
}

export default function CommentsSection({ comments }: { comments: Comment[] }) {
  const [text, setText] = useState("");
  return (
    <CardContent>
      <Box sx={{ display: "flex", alignItems: "flex-end", width: "100%", position: "relative" }}>
        <TextField
          fullWidth
          placeholder="Adicionar um comentário"
          variant="outlined"
          size="small"
          multiline
          minRows={1}
          maxRows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          sx={{
            "& textarea": {
              overflowY: "auto",
              pr: 1
            }
          }}
          InputProps={{
            endAdornment: text.length > 0 && (
              <IconButton
                size="small"
                onClick={() => setText("")}
                sx={{ alignSelf: "flex-end", pl: 3 }}
              >
                <SendIcon fontSize="small" />
              </IconButton>
            )
          }}
        />
      </Box>

      <Typography variant="subtitle1" gutterBottom sx={{ mt: 4 }}>
        Todos os comentários
      </Typography>

      {comments.map((c) => (
        <Box key={c.id} mt={6}>
          <UserHeader {...c.user} />
          <TextContent {...c.content} />
        </Box>
      ))}
    </CardContent>
  );
}
