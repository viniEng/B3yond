import { Box, Button } from "@mui/material";

type Props = {
  onLike: () => Promise<void>;
  onCommentClick: () => void;
  disabled?: boolean;
};

export default function ReactionBar({ onLike, onCommentClick, disabled }: Props) {
  return (
    <Box sx={{
      display: 'flex', justifyContent: 'space-around',
      borderTop: '1px solid #eee', pt: 2, mt: 2
    }}>
      <Button onClick={onLike} disabled={disabled}>Gostei</Button>
      <Button onClick={onCommentClick}>Comentar</Button>
    </Box>
  );
}
