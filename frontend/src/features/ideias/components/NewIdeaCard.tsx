import { Card, CardContent, Avatar, Button, Box } from "@mui/material";

export default function NewIdeaCard() {
  return (
    <Card sx={{ p: 3 }}>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar src="/meu-avatar.png" sx={{ width: 48, height: 48, mr: 2 }} />
        <Button
          fullWidth
          variant="outlined"
          size="medium"
          sx={{
            justifyContent: "flex-start",
            textAlign: "left",
            textTransform: "none",
            borderColor: "#D9D9D9",
            color: "#2B2727",
            "&:hover": {
              borderColor: "#D9D9D9",
              backgroundColor: "#f5f5f5", // opcional, pode remover se não quiser cor de fundo
              color: "#2B2727"
            }
          }}
        >
          Poste uma ideia
        </Button>
      </CardContent>
    </Card>
  );
}
