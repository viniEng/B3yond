import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  MenuItem,
  Select,
  TextField,
  Typography,
  InputLabel,
  FormControl,
  SelectChangeEvent,
} from "@mui/material";

export const NovaIniciativaPage: React.FC = () => {
  const [categoria, setCategoria] = useState("");

  const handleCategoriaChange = (event: SelectChangeEvent<string>) => {
    setCategoria(event.target.value);
  };

  const categoriasMock = [
    "Iris lopsus ibis",
    "XXXXXXXX",
    "TESTE",
    "B3",
  ];

  return (
    <Container maxWidth="md" 
      sx={{ py: 4, "& .MuiOutlinedInput-root": {
        borderRadius: "30px",
      } }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Home &gt; Iniciativas &gt; Nova iniciativa
      </Typography>

      <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
        Nova iniciativa
      </Typography>

      <Box
        component="form"
        noValidate
        autoComplete="off"
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <TextField label="Título da sua iniciativa" placeholder="Digite aqui o título da iniciativa" fullWidth />
        <TextField label="Objetivo da iniciativa" placeholder="Título da ideia" fullWidth />
        <TextField
          label="Descrição detalhada da iniciativa"
          placeholder="Digite aqui a descrição da iniciativa"
          multiline
          fullWidth
        />
        <TextField
          label="Justificativa / Problema que será resolvido"
          placeholder="Digite aqui a justificativa"
          fullWidth
        />
        <TextField
          label="Stakeholders principais (os envolvidos ou impactados)"
          placeholder="Digite aqui os Stakeholders envolvidos"
          fullWidth
        />
        <TextField
          label="Prazo estimado / Cronograma preliminar"
          placeholder="Digite aqui o prazo estimado"
          fullWidth
        />
        <TextField
          label="Orçamento estimado (se aplicável e conhecido)"
          placeholder="Digite aqui o orçamento estimado"
          fullWidth
        />
        <TextField
          label="Indicadores de sucesso esperados (KPIs)"
          placeholder="Digite aqui os KPIs"
          fullWidth
        />
        <TextField
          label="Alguma(s) ideia(s) do fórum de ideias te inspirou? Cole o(s) código(s) aqui."
          placeholder="Digite aqui o código da iniciativa"
          fullWidth
        />

        <FormControl fullWidth>
          <InputLabel id="categoria-label">Categorias da ideia</InputLabel>
          <Select
            labelId="categoria-label"
            value={categoria}
            onChange={handleCategoriaChange}
            displayEmpty
            label="Categorias da iniciativa"
          >
            {categoriasMock.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button
          variant="contained"
          sx={{
            backgroundColor: "#001769",
            borderRadius: "30px",
            minHeight: "48px",
            width: "250px",
            alignSelf: "center",
            fontWeight: "bold",
            "&:hover": { backgroundColor: "#002b99" },
          }}
        >
          Cadastrar Iniciativa
        </Button>
      </Box>
    </Container>
  );
};

export default NovaIniciativaPage;