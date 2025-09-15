import { Box, Typography } from "@mui/material";

export default function CommentList({ items }: {
  items: Array<{ id: string; text: string; createdAt: string | null }>
}) {
  if (!items.length) return <Typography color="text.secondary">Seja o primeiro a comentar</Typography>;
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {items.map(c => (
        <Box key={c.id} sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fafafa', border: '1px solid #eee' }}>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{c.text}</Typography>
          {c.createdAt && <Typography variant="caption" color="text.secondary">{new Date(c.createdAt).toLocaleString()}</Typography>}
        </Box>
      ))}
    </Box>
  );
}
