import React, { useState } from "react";
import {
  Box, Button, Container, MenuItem, Select, TextField, Typography,
  InputLabel, FormControl, SelectChangeEvent, Alert, CircularProgress,
  ListSubheader
} from "@mui/material";
import { criarIniciativa } from "../services/api";
import { useNavigate } from "react-router-dom";
import { CATEGORIAS_PADRAO_GROUPED } from "../categorias";
import { PageHeader } from '../../../shared/components/PageHeader';

export const NovaIniciativaPage: React.FC = () => {
  const nav = useNavigate();

  const [titulo, setTitulo] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [justificativa, setJustificativa] = useState("");
  const [stakeholders, setStakeholders] = useState("");
  const [prazo, setPrazo] = useState("");
  const [orcamento, setOrcamento] = useState("");
  const [kpis, setKpis] = useState("");
  const [inspiracoes, setInspiracoes] = useState("");
  const [categoria, setCategoria] = useState("");
  

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const handleCategoriaChange = (event: SelectChangeEvent<string>) => {
    setCategoria(event.target.value as string);
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        titulo,
        objetivo,
        descricao,
        justificativa,
        stakeholders,
        prazo,
        orcamento,
        kpis,
        inspiracoes,
        categoria,
      };
      
      const { id } = await criarIniciativa(payload);
      nav(`/iniciativas/${id}`, { replace: true });
    } catch (_e) {
      setError("Não foi possível cadastrar a iniciativa.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader />
      <Container maxWidth="md"
        sx={{ py: 4, "& .MuiOutlinedInput-root": { borderRadius: "30px" } }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Home &gt; Iniciativas &gt; Nova iniciativa
        </Typography>

        <Typography variant="h4" fontWeight="bold" sx={{ mb: 4 }}>
          Nova iniciativa
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" noValidate autoComplete="off"
          onSubmit={onSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <TextField
            label="Título da sua iniciativa"
            placeholder="Digite aqui o título da iniciativa"
            fullWidth
            required
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
          />

          <TextField
            label="Objetivo da iniciativa"
            placeholder="Título da ideia"
            fullWidth
            value={objetivo}
            onChange={e => setObjetivo(e.target.value)}
          />

          <TextField
            label="Descrição detalhada da iniciativa"
            placeholder="Digite aqui a descrição da iniciativa"
            multiline fullWidth
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
          />

          <TextField
            label="Justificativa / Problema que será resolvido"
            placeholder="Digite aqui a justificativa"
            fullWidth
            value={justificativa}
            onChange={e => setJustificativa(e.target.value)}
          />

          <TextField
            label="Stakeholders principais (os envolvidos ou impactados)"
            placeholder="Digite aqui os Stakeholders envolvidos"
            fullWidth
            value={stakeholders}
            onChange={e => setStakeholders(e.target.value)}
          />

          <TextField
            label="Prazo estimado / Cronograma preliminar"
            placeholder="Digite aqui o prazo estimado"
            fullWidth
            value={prazo}
            onChange={e => setPrazo(e.target.value)}
          />

          <TextField
            label="Orçamento estimado (se aplicável e conhecido)"
            placeholder="Digite aqui o orçamento estimado"
            fullWidth
            value={orcamento}
            onChange={e => setOrcamento(e.target.value)}
          />

          <TextField
            label="Indicadores de sucesso esperados (KPIs)"
            placeholder="Digite aqui os KPIs"
            fullWidth
            value={kpis}
            onChange={e => setKpis(e.target.value)}
          />

          <TextField
            label="Alguma(s) ideia(s) do fórum te inspirou? Cole o(s) código(s)."
            placeholder="Digite aqui os códigos das ideias"
            fullWidth
            value={inspiracoes}
            onChange={e => setInspiracoes(e.target.value)}
          />

          <FormControl fullWidth>
            <InputLabel id="categoria-label">Categoria da iniciativa</InputLabel>

            <Select<string>
              labelId="categoria-label"
              id="categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              label="Categoria da iniciativa"
              renderValue={(selected) => selected || 'Selecione…'}
              MenuProps={{ PaperProps: { sx: { maxHeight: 360 } } }}
            >
              {Object.entries(CATEGORIAS_PADRAO_GROUPED).flatMap(([grupo, itens]) => [
                <ListSubheader key={`${grupo}-hdr`} disableSticky>
                  {grupo}
                </ListSubheader>,
                ...itens.map((it) => (
                  <MenuItem key={it} value={it}>
                    {it}
                  </MenuItem>
                )),
              ])}

              <ListSubheader disableSticky>Outros</ListSubheader>
              <MenuItem value="Outro">Outro</MenuItem>
            </Select>
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            disabled={saving}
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
            {saving ? <CircularProgress size={22} sx={{ color: '#fff' }}/> : 'Cadastrar Iniciativa'}
          </Button>
        </Box>
      </Container>
    </>
  );
};

export default NovaIniciativaPage;
