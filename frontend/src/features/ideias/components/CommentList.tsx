import {
  Avatar,
  Box,
  Button,
  Chip,
  Stack,
  Typography,
} from "@mui/material";

type Author = {
  name: string | null;
  username: string | null;
  host: string | null;
  avatarUrl: string | null;
};

export type CommentNode = {
  id: string;
  text: string;
  createdAt: string | null;
  author?: Author;
  stats?: {
    reactions: Record<string, number>;
    myReaction: string | null;
  };
  replies?: CommentNode[];
};

type Props = {
  items: CommentNode[];
  onReply?: (noteId: string) => void;
  onReact?: (noteId: string, reaction?: string) => void; // default ❤️
  /** deslocamento visual do nível (interno – não passar de fora) */
  _level?: number;
};

export default function CommentList({
  items,
  onReply,
  onReact,
  _level = 0,
}: Props) {
  if (!items?.length) {
    return (
      <Typography color="text.secondary">Seja o primeiro a comentar</Typography>
    );
  }

  return (
    <Stack spacing={2}>
      {items.map((c) => (
        <CommentItem
          key={c.id}
          item={c}
          onReply={onReply}
          onReact={onReact}
          level={_level}
        />
      ))}
    </Stack>
  );
}

function CommentItem({
  item,
  onReply,
  onReact,
  level,
}: {
  item: CommentNode;
  onReply?: (noteId: string) => void;
  onReact?: (noteId: string, reaction?: string) => void;
  level: number;
}) {
  const name =
    item.author?.name ||
    item.author?.username ||
    "usuário";
  const avatar = item.author?.avatarUrl || undefined;

  const reactions = item.stats?.reactions ?? {};
  const myReaction = item.stats?.myReaction ?? null;

  const chips = Object.entries(reactions)
    // ordena pelo maior count
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
    .map(([emoji, count]) => (
      <Chip
        key={emoji}
        size="small"
        label={`${emoji} ${count}`}
        variant={myReaction === emoji ? "filled" : "outlined"}
        color={myReaction === emoji ? "primary" : "default"}
        sx={{ height: 24 }}
      />
    ));

  const handleReact = () => {
    // se já reagiu, não tenta reagir de novo (evita 400 ALREADY_REACTED)
    if (myReaction) return;
    onReact?.(item.id, "❤️"); // padrão
  };

  return (
    <Box>
      {/* bloco do comentário */}
      <Box
        sx={{
          p: 1.5,
          borderRadius: 2,
          bgcolor: "#fafafa",
          border: "1px solid #eee",
          ml: level ? 6 : 0, // recuo para filhos
          position: "relative",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
          <Avatar src={avatar} sx={{ width: 28, height: 28, mr: 1 }} />
          <Typography variant="subtitle2" fontWeight={600}>
            {name}
          </Typography>
          {item.createdAt && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ ml: "auto" }}
            >
              {new Date(item.createdAt).toLocaleString()}
            </Typography>
          )}
        </Box>

        <Typography sx={{ whiteSpace: "pre-wrap" }}>{item.text}</Typography>

        {/* linha de ações */}
        <Box
          sx={{
            mt: 1,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="text"
            size="small"
            onClick={() => onReply?.(item.id)}
            sx={{ px: 0.5 }}
          >
            RESPONDER
          </Button>

          <Button
            variant="text"
            size="small"
            onClick={handleReact}
            disabled={!!myReaction}
            color={myReaction ? "primary" : "inherit"}
            sx={{ px: 0.5, fontWeight: myReaction ? 700 : 500 }}
          >
            {myReaction ? "CURTIDO" : "CURTIR"}
          </Button>

          {/* chips de reações */}
          {chips.length > 0 && (
            <Stack direction="row" spacing={0.75} sx={{ ml: 1 }}>
              {chips}
            </Stack>
          )}
        </Box>
      </Box>

      {/* filhos */}
      {item.replies && item.replies.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <CommentList
            items={item.replies}
            onReply={onReply}
            onReact={onReact}
            _level={level + 1}
          />
        </Box>
      )}
    </Box>
  );
}
