import React, { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Paper,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Checkbox,
  ListItemText,
  // E o tipo para o evento do Select
  SelectChangeEvent 
} from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import { UserHeader } from "../../../shared/components/UserHeader";

// Tipagem dos dados da iniciativa (pode vir de API futuramente)
interface HistoryDetail {
  status: string;
  title: string;
  subtitle: string;
  description: string;
}
interface Initiative {
  id: string;
  title: string;
  categories: string[];
  objectives: string;
  description: string;
  problem: string;
  stakeholders: string;
  estimatedDeadline: string;
  estimatedSchedule: string;
  kpis: string[];
  history: HistoryDetail[];
  author: {
    avatarUrl: string;
    name: string;
    username: string;
  };
}

export default function InitiativeDetail() {
  const { title } = useParams<{ title: string }>();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  

  const [tab, setTab] = useState<"detalhes" | "gerenciamento">("detalhes");

  // Mock (substituir por fetch real via id)
  const initiative: Initiative = {
    id: "1",
    title: "Iniciativa sem título",
    categories: ["Inovação", "Tecnologia"],
    objectives: "Aumentar a eficiência dos processos internos.",
    description:
      "Esta iniciativa visa implementar novas ferramentas digitais para melhorar a colaboração entre equipes.",
    problem:
      "Atualmente os processos são manuais e fragmentados, causando retrabalho.",
    stakeholders: "Equipe de TI, Gerentes de Projeto, Diretoria",
    estimatedDeadline: "Dezembro/2025",
    estimatedSchedule: "Q4/2025",
    kpis: ["Redução de 30% no retrabalho", "Aumento de 20% na produtividade"],
    history: [
        {
        status: "Submetida",
        title: "A iniciativa foi cadastrada",
        subtitle: "Você cadastrou essa iniciativa em 22 de fev. de 2022",
        description: "Você cadastrou a sua iniciativa. Agora precisa aguardar a equipe de Inovação da B3 analisar ela.",
        },
        {
        status: "Em Análise",
        title: "Análise iniciada pela equipe de Inovação",
        subtitle: "Maria Silva (Equipe de Inovação) iniciou a análise em 28 de fev. de 2022",
        description: "A equipe está revisando a viabilidade, o impacto e os recursos necessários para a sua iniciativa.",
        },
        {
        status: "Aprovada",
        title: "Iniciativa Aprovada!",
        subtitle: "O Comitê de Inovação aprovou a iniciativa em 15 de mar. de 2022",
        description: "Parabéns! Sua iniciativa foi aprovada e agora seguirá para a fase de planejamento de execução.",
        },
        {
        status: "Em Execução",
        title: "A execução da iniciativa começou",
        subtitle: "João Pereira foi designado como líder do projeto em 02 de abr. de 2022",
        description: "A equipe do projeto foi montada e os primeiros passos para a implementação já foram dados.",
        },
    ],
    author: {
      avatarUrl: "/meu-avatar.png",
      name: "Rafael",
      username: "rafael",
    },
  };

    const allCategories = [
        "Inovação",
        "Tecnologia",
        "Processos",
        "Marketing",
        "Financeiro",
        "RH",
        "Sustentabilidade",
    ];  
    // Estado para as categorias selecionadas
    const [selectedCategories, setSelectedCategories] = useState<string[]>(initiative.categories);

    const handleCategoryChange = (event: SelectChangeEvent<typeof selectedCategories>) => {
        const {
        target: { value },
        } = event;
        setSelectedCategories(
        // On autofill we get a stringified value.
        typeof value === 'string' ? value.split(',') : value,
        );
    };

    const allStatuses = [
        "Submetida",
        "Em Análise",
        "Aprovada",
        "Em Execução",
        "Pausada",
        "Cancelada",
        "Concluída",
    ];

    // Pega o último status do histórico para ser o valor inicial
    const latestStatus = initiative.history[initiative.history.length - 1]?.status || "";
    const [currentStatus, setCurrentStatus] = useState<string>(latestStatus);

    const handleStatusChange = (event: SelectChangeEvent<string>) => {
        setCurrentStatus(event.target.value);
    };

  return (
    <Box>
      {/* Header */}
      <PageHeader />

      {/* Switch Tabs como card */}
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          p: 1,
          mb: 3,
          display: "flex",
          alignItems: "center",
          borderRadius: 0,
        }}
      >
        <ToggleButtonGroup
          value={tab}
          exclusive
          onChange={(_, newValue) => newValue && setTab(newValue)}
          aria-label="tabs"
          sx={{
            display: "flex",
            "& .MuiToggleButton-root": {
              border: "none",
              borderRadius: 0,
              textTransform: "none",
              fontWeight: "weight",
              color: "#818284ff",
              "&:hover": { backgroundColor: "transparent" },
            },
            "& .Mui-selected": {
              color: "#01B1E6",
              borderBottom: "3px solid #01B1E6",
              backgroundColor: "transparent",
            },
            pl: { xs: 4, sm: 4, md: 6 },
            gap: 4
          }}
        >
          <ToggleButton value="detalhes">Detalhes</ToggleButton>
          <ToggleButton value="gerenciamento">Gerenciamento</ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {tab === "detalhes" && (
        <Box px={3} mb={3}>
          {/* Timeline de status */}
            <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={4}
            alignItems="center"
            justifyContent="center"
            sx={{
                mt:{ xs: 7, sm: 8, md: 10 },
                mb:{ xs: 7, sm: 8, md: 10 }
            }}
            >
            {initiative.history.map((historyItem, idx) => (
                <Box
                key={idx}
                sx={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                }}
                >
                {/* Botão do status */}
                <Chip
                    label={historyItem.status}
                    sx={{
                    backgroundColor: "#FFD862",
                    color: "#2C3E71",
                    fontWeight: 700,
                    height: 40,
                    fontSize: 14,
                    }}
                />


                {/* Linha entre os status (não desenha no último) */}
                {idx < initiative.history.length - 1 && (
                    <Box
                    sx={{
                        position: "absolute",
                        top: { xs: "50%", sm: "50%" },
                        left: { xs: "50%", sm: "100%" },
                        width: { xs: "2px", sm: "50px" }, // altura se vertical, largura se horizontal
                        height: { xs: "50px", sm: "2px" },
                        backgroundColor: "#FFD862",
                        zIndex: 0,
                        transform: { xs: "translateX(-50%)", sm: "translateY(-50%)" },
                    }}
                    />
                )}
                </Box>
            ))}
            </Stack>

            {/* Objetivos e outros campos */}
            <Box
            sx={{pl: { xs: 4, sm: 4, md: 6 }}}>
                <Box mb={2}>
                    <Typography variant="h4" fontWeight="bold">
                    {initiative.title}
                    </Typography>
                </Box>
                <Divider sx={{mb: 3}}></Divider>

                {/*Categorias*/}
                <Stack 
                    direction="row" 
                    spacing={1} mb={3} 
                    flexWrap="wrap"
                > 
                    {initiative.categories.map((cat, idx) => ( 
                        <Chip 
                            key={idx} 
                            label={cat} 
                            sx={{ 
                                backgroundColor: "#FFF",
                                color: "#2C3E71",
                                fontWeight: 700,
                                border: "2px solid #2C3E71", 
                            }} 
                        />
                    ))} 
                </Stack>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Objetivo da iniciativa
                    </Typography>
                    <Typography>{initiative.objectives}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Descrição detalhada da iniciativa
                    </Typography>
                    <Typography>{initiative.description}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Justificativa / Problema que será resolvido
                    </Typography>
                    <Typography>{initiative.problem}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Stakeholders principais (os envolvidos ou impactados)
                    </Typography>
                    <Typography>{initiative.stakeholders}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Prazo estimado / Cronograma preliminar
                    </Typography>
                    <Typography>{initiative.estimatedDeadline}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Orçamento estimado (se aplicável e conhecido)
                    </Typography>
                    <Typography>{initiative.estimatedSchedule}</Typography>
                </Box>

                <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                    Indicadores de sucesso esperados (KPIs)
                    </Typography>
                    <ul>
                    {initiative.kpis.map((kpi, idx) => (
                        <li key={idx}>
                        <Typography>{kpi}</Typography>
                        </li>
                    ))}
                    </ul>
                </Box>
                <Divider sx={{mb: 3}}></Divider>
                {/* Autor */}
                <Box mt={4}>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                    Autor da Iniciativa
                    </Typography>
                    <UserHeader
                    avatarUrl={initiative.author.avatarUrl}
                    name={initiative.author.name}
                    username={initiative.author.username}
                    />
                </Box>
            </Box>
        </Box>
        )}

        {tab === "gerenciamento" && (
            <Box sx={{ mb: 3 }}>
                <Box sx={{pl: { xs: 5, sm: 6, md: 8 }}}>
                {/* Campos superiores */}
                    <Stack spacing={3}>
                    {/* Alterar categorias */}
                        {/* Container para alinhar Categorias e Setor lado a lado */}
                        <Stack direction="row" spacing={3}>
                        {/* Alterar categorias */}
                            {/* Alterar categorias - AGORA COM SELECT MÚLTIPLO */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                                Alterar categorias
                                </Typography>
                                <FormControl fullWidth>
                                    <InputLabel id="multiple-categories-label">Categorias</InputLabel>
                                    <Select
                                    labelId="multiple-categories-label"
                                    id="multiple-categories-chip"
                                    multiple
                                    value={selectedCategories}
                                    onChange={handleCategoryChange}
                                    input={<OutlinedInput id="select-multiple-chip" label="Categorias" />}
                                    renderValue={(selected) => (
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {selected.map((value) => (
                                            <Chip 
                                                key={value} 
                                                label={value}
                                                sx={{
                                                    backgroundColor: "#FFF",
                                                    color: "#2C3E71",
                                                    fontWeight: 700,
                                                    border: "2px solid #2C3E71",
                                                }}
                                            />
                                        ))}
                                        </Box>
                                    )}
                                    >
                                    {allCategories.map((category) => (
                                        <MenuItem key={category} value={category}>
                                        <Checkbox checked={selectedCategories.indexOf(category) > -1} />
                                        <ListItemText primary={category} />
                                        </MenuItem>
                                    ))}
                                    </Select>
                                </FormControl>
                            </Box>

                            {/* Nome do setor */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                                Setor
                                </Typography>
                                <TextField
                                fullWidth
                                placeholder="Digite o nome do setor"
                                variant="outlined"
                                size="small"
                                />
                            </Box>
                        </Stack>

                        {/* Viabilidade */}
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                            Viabilidade
                            </Typography>
                            <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Adicione informações sobre a viabilidade"
                            variant="outlined"
                            size="small"
                            />
                        </Box>

                        {/* Feedback geral */}
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                            Feedback Geral
                            </Typography>
                            <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Adicione feedback geral"
                            variant="outlined"
                            size="small"
                            />
                        </Box>

                        {/* Alterar status */}
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                            Alterar status
                            </Typography>
                            <FormControl fullWidth>
                                <InputLabel id="status-select-label">Status</InputLabel>
                                <Select
                                labelId="status-select-label"
                                id="status-select"
                                value={currentStatus}
                                label="Status"
                                onChange={handleStatusChange}
                                renderValue={(selected) => (
                                    <Chip
                                    label={selected}
                                    sx={{
                                        backgroundColor: "#FFD862",
                                        color: "#2C3E71",
                                        fontWeight: 700,
                                    }}
                                    />
                                )}
                                >
                                {allStatuses.map((status) => (
                                    <MenuItem key={status} value={status}>
                                    {status}
                                    </MenuItem>
                                ))}
                                </Select>
                            </FormControl>
                        </Box>

                        {/* Primeiros passos */}
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" mb={1}>
                            Primeiros Passos
                            </Typography>
                            <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Descreva os primeiros passos da iniciativa"
                            variant="outlined"
                            size="small"
                            />
                        </Box>

                        {/* Botão centralizado */}
                        <Box display="flex" justifyContent="center" mt={2}>
                            <Button
                            variant="contained"
                            sx={{
                                backgroundColor: "#2C3E71",
                                color: "#fff",
                                fontWeight: 500,
                                px: 6,
                                py: 1,
                                "&:hover": { backgroundColor: "#0199c8" },
                                borderRadius: 5
                            }}
                            >
                            Salvar Modificações
                            </Button>
                        </Box>

                        {/* Timeline vertical */}
                        <Box mt={5}>
                            <Typography variant="subtitle1" fontWeight="bold" mb={2}>
                                Alterações de status da iniciativa
                            </Typography>
                            <Stack spacing={4}> {/* Aumentei o espaçamento para acomodar mais texto */}
                                {initiative.history.map((item, idx) => (
                                <Box key={idx} sx={{ display: "flex" }}>
                                    
                                    {/* --- COLUNA ESQUERDA (Chip e Linha) --- */}
                                    <Box
                                    sx={{
                                        width: 120,
                                        position: "relative",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        mr: 2,
                                    }}
                                    >
                                    <Chip
                                        label={item.status}
                                        sx={{
                                        backgroundColor: "#FFD862",
                                        color: "#2C3E71",
                                        fontWeight: 700,
                                        zIndex: 1,
                                        }}
                                    />
                                    {idx < initiative.history.length - 1 && (
                                        <Box
                                        sx={{
                                            position: "absolute",
                                            top: 32,
                                            width: "2px",
                                            height: (theme) => `calc(100% + ${theme.spacing(4)})`,
                                            backgroundColor: "#FFD862",
                                        }}
                                        />
                                    )}
                                    </Box>

                                    {/* --- COLUNA DIREITA (Textos Mockados) --- */}
                                    <Box sx={{ pt: 0.5 }}>
                                    <Typography
                                        variant="subtitle1"
                                        fontWeight="bold"
                                        sx={{ color: "#2C3E71" }}
                                    >
                                        {item.title}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        display="block"
                                        sx={{ color: "#001B7496", my: 0.5 }}
                                    >
                                        {item.subtitle}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: "#6D6E70" }}>
                                        {item.description}
                                    </Typography>
                                    </Box>
                                </Box>
                                ))}
                            </Stack>
                        </Box>
                    </Stack>
                </Box>
            </Box>
            )}
            
        </Box>
    );
}
