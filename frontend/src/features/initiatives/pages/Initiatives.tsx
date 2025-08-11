import { Box, Grid, TextField, Button, Container, InputAdornment } from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import { SearchInput } from "../../../shared/components/SearchInput";
import InitiativeCard from "../components/InitiativeCard";
import { useState } from "react";

export const InitivativePage = () => {
  const [search, setSearch] = useState("");

  const initiatives = [
    {
      avatarUrl: "https://via.placeholder.com/50",
      name: "João Silva",
      username: "joaosilva",
      title: "Plataforma de Inovação",
      description: "Sistema para conectar ideias e colaboradores.",
      categories: ["Tecnologia", "Inovação"],
    },
    {
      avatarUrl: "https://via.placeholder.com/50",
      name: "Maria Souza",
      username: "mariasouza",
      title: "App de Sustentabilidade",
      description: "Aplicativo para incentivar práticas sustentáveis.",
      categories: ["Meio Ambiente", "Educação"],
    },
  ];

  return (
    <>
      <PageHeader />

      {/* Container centralizado com espaçamento */}
      <Container
        maxWidth={false}
        sx={{
          px: { xs: 2, sm: 5, md: 8 },
          mt: 6,
        }}
      >
        <Grid container spacing={2}>
          {/* Coluna Esquerda */}
          <Grid item xs={12} md={8}>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Procurar iniciativas...'/>

            {initiatives
              .filter((i) =>
                i.title.toLowerCase().includes(search.toLowerCase())
              )
              .map((initiative, index) => (
                <Box key={index} sx={{ mb: 3 }}>
                  <InitiativeCard {...initiative} />
                </Box>
              ))
            }
          </Grid>

          {/* Coluna Direita */}
          <Grid item xs={12} md={4}
            sx={{
              display: "flex",
              justifyContent: { xs: "flex-start", md: "flex-end" },
              alignItems: "flex-start",
            }}
          >
            <Button
              variant="contained"
              sx={{
                backgroundColor: '#FFD862',
                color: '#001769',
                borderRadius: 5,
                pl: 3,
                pr: 3,
                '&:hover': { backgroundColor: '#e6c14f' },
              }}
            >
              + Cadastrar Iniciativa
            </Button>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default InitivativePage;
