import { Box, Button, TextField } from "@mui/material";
import { useState } from "react";

export default function CommentComposer({ onSubmit, disabled }: {
  onSubmit: (text: string) => Promise<void>;
  disabled?: boolean;
}) {
  const [text, setText] = useState("");
  return (
    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
      <TextField
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Compartilhe sua ideia..."
        fullWidth multiline minRows={2}
      />
      <Button
        variant="contained"
        onClick={async () => { if (!text.trim()) return; await onSubmit(text.trim()); setText(""); }}
        disabled={disabled}
      >
        Publicar
      </Button>
    </Box>
  );
}
