import { Box, Button } from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

type Props = {
  onLike: () => Promise<void> | void;
  onCommentClick?: () => void;
  liked?: boolean;
  disabled?: boolean;
};

export default function ReactionBar({
  onLike,
  onCommentClick,
  liked = false,
  disabled = false,
}: Props) {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        borderTop: "1px solid #eee",
        borderBottom: "1px solid #eee",
        py: 1.5,
        mt: 2,
      }}
    >
      <Button
        variant="text"
        startIcon={liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        onClick={onLike}
        disabled={disabled}
        sx={{ fontWeight: 600 }}
      >
        {liked ? "Você curtiu" : "Gostei"}
      </Button>

      <Button
        variant="text"
        startIcon={<ChatBubbleOutlineIcon />}
        onClick={onCommentClick}
        disabled={disabled}
        sx={{ fontWeight: 600 }}
      >
        Comentar
      </Button>
    </Box>
  );
}
