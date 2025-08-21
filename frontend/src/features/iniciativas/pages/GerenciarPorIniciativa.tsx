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
} from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import { UserHeader } from "../../../shared/components/UserHeader";

// Tipagem dos dados da iniciativa (pode vir de API futuramente)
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
  history: string[];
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
    history: ["Submetida", "Em Análise", "Aprovada", "Em Execução"],
    author: {
      avatarUrl: "/meu-avatar.png",
      name: "Rafael",
      username: "rafael",
    },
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
        <Box px={3}>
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
            {initiative.history.map((status, idx) => (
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
                    label={status}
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
            <Box p={3}>
            <Typography>⚙️ Área de gerenciamento em construção...</Typography>
            </Box>
        )}
        </Box>
    );
}
