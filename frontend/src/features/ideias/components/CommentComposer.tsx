// src/features/ideas/components/CommentComposer.tsx
import { Box, Button, Chip, TextField } from "@mui/material";
import { useState } from "react";

export default function CommentComposer({
  onSubmit,
  disabled,
  replyingTo,      // { noteId, preview? }
  onCancelReply,
}: {
  onSubmit: (text: string, replyToNoteId?: string) => Promise<void>;
  disabled?: boolean;
  replyingTo?: { noteId: string; preview?: string } | null;
  onCancelReply?: () => void;
}) {
  const [text, setText] = useState("");

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 2 }}>
      {replyingTo && (
        <Box>
          <Chip
            color="primary"
            variant="outlined"
            onDelete={onCancelReply}
            label={`Respondendo ${replyingTo.preview ? `a: ${replyingTo.preview}` : "a um comentário"}`}
          />
        </Box>
      )}

      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escreva um comentário…"
          fullWidth
          multiline
          minRows={2}
        />
        <Button
          variant="contained"
          onClick={async () => {
            const t = text.trim();
            if (!t) return;
            await onSubmit(t, replyingTo?.noteId);
            setText("");
          }}
          disabled={disabled}
        >
          Publicar
        </Button>
      </Box>
    </Box>
  );
}
