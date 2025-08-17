import { Card, CardContent, Avatar, Button } from "@mui/material";
import { useState } from "react";
import NewIdeaModal from "./NewIdeaModal"; // ajuste o caminho conforme sua pasta

export default function NewIdeaCard() {
  const [open, setOpen] = useState(false);

  // Exemplo de dados do usuário
  const user = {
    avatarUrl: "/meu-avatar.png",
    name: "João da Silva",
    username: "joaosilva"
  };

  const categories = ["Inovação", "Processos", "Tecnologia"];

  const handleSubmit = (idea: { title: string; content: string; category: string }) => {
    console.log("Nova ideia cadastrada:", idea);
    setOpen(false);
  };

  return (
    <>
      <Card sx={{ p: 3 }}>
        <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar src={user.avatarUrl} sx={{ width: 48, height: 48, mr: 2 }} />
          <Button
            fullWidth
            variant="outlined"
            size="medium"
            onClick={() => setOpen(true)}
            sx={{
              justifyContent: "flex-start",
              textAlign: "left",
              textTransform: "none",
              borderColor: "#D9D9D9",
              color: "#2B2727",
              "&:hover": {
                borderColor: "#D9D9D9",
                backgroundColor: "#f5f5f5",
                color: "#2B2727"
              }
            }}
          >
            Poste uma ideia
          </Button>
        </CardContent>
      </Card>

      {/* Modal de cadastro de ideia */}
      <NewIdeaModal
        open={open}
        onClose={() => setOpen(false)}
        user={user}
        categories={categories}
        onSubmit={handleSubmit}
      />
    </>
  );
}
