import { Box, Grid, Container, Button } from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import { SearchInput } from "../../../shared/components/SearchInput";
import InitiativeCard from "../components/InitiativeCard";
import { useState } from "react";
import InitiativeFilter from "../components/InitiativeFilter";

export const InitivativePage = () => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    categories: [] as string[],
    statuses: [] as string[],
    kpis: [] as string[],
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  const initiatives = [
    {
      avatarUrl: "https://via.placeholder.com/50",
      name: "João Silva",
      username: "joaosilva",
      title: "Plataforma de Inovação",
      description: "Sistema para conectar ideias e colaboradores.",
      categories: ["Tecnologia", "Inovação"],
      status: "Em andamento",
      kpis: ["KPI 1"],
      createdAt: new Date("2025-08-01"),
    },
    {
      avatarUrl: "https://via.placeholder.com/50",
      name: "Maria Souza",
      username: "mariasouza",
      title: "App de Sustentabilidade",
      description: "Aplicativo para incentivar práticas sustentáveis.",
      categories: ["Meio Ambiente", "Educação"],
      status: "Concluído",
      kpis: ["KPI 2"],
      createdAt: new Date("2025-07-25"),
    },
  ];

  const filteredInitiatives = initiatives.filter(i => {
    const matchesSearch = i.title.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filters.categories.length === 0 ||
      i.categories.some(cat => filters.categories.includes(cat));

    const matchesStatus =
      filters.statuses.length === 0 || filters.statuses.includes(i.status);

    const matchesKpis =
      filters.kpis.length === 0 || (i.kpis && i.kpis.some(kpi => filters.kpis.includes(kpi)));

    const matchesStartDate =
      !filters.startDate || (i.createdAt && i.createdAt >= filters.startDate);

    const matchesEndDate =
      !filters.endDate || (i.createdAt && i.createdAt <= filters.endDate);

    return matchesSearch && matchesCategory && matchesStatus && matchesKpis && matchesStartDate && matchesEndDate;
  });

  return (
    <>
      <PageHeader />

      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 5, md: 8 }, mt: 6 }}>
        <Grid container spacing={5}>
          {/* Coluna Esquerda */}
          <Grid item xs={12} md={8}>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Procurar iniciativas...' />
            {filteredInitiatives.map((initiative, index) => (
              <Box key={index} sx={{ mb: 3 }}>
                <InitiativeCard {...initiative} />
              </Box>
            ))}
          </Grid>

          {/* Coluna Direita */}
          <Grid item xs={12} md={4}
            sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}
          >
            <Button
              variant="contained"
              sx={{
                backgroundColor: '#FFD862',
                color: '#001769',
                borderRadius: 5,
                pl: 3,
                pr: 3,
                mb:6,
                '&:hover': { backgroundColor: '#e6c14f' },
              }}
            >
              + Cadastrar Iniciativa
            </Button>

            {/* Filtro */}
            <InitiativeFilter
              categories={["Tecnologia", "Inovação", "Meio Ambiente", "Educação"]}
              statuses={["Em andamento", "Concluído"]}
              kpis={["KPI 1", "KPI 2", "KPI 3"]}
              onFilterChange={setFilters}
            />
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default InitivativePage;
