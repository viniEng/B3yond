import { useState } from "react";
import {
  Box,
  Container,
  Grid,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Typography,
  Paper,
} from "@mui/material";
import { SearchInput } from "../../../shared/components/SearchInput";
import InitiativeFilter from "../components/InitiativeFilter";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../../shared/components/PageHeader";

// Tipagem opcional para clareza
type Initiative = {
  id: number;
  submissionDate: string;        // dd/mm/aaaa
  status: string;
  title: string;
  categories: string[];
  kpis: string[];
};

// Mock de iniciativas (agora com categories e kpis)
const mockInitiatives: Initiative[] = [
  {
    id: 1,
    submissionDate: "10/10/2025",
    status: "Em andamento",
    title: "Plataforma de Inovação",
    categories: ["Inovação", "Tecnologia"],
    kpis: ["ROI", "Engajamento"],
  },
  {
    id: 2,
    submissionDate: "23/01/2025",
    status: "Concluída",
    title: "Programa de Gamificação",
    categories: ["Processos"],
    kpis: ["Satisfação"],
  },
  {
    id: 3,
    submissionDate: "13/09/2025",
    status: "Pendente",
    title: "Novo Dashboard de KPIs",
    categories: ["Tecnologia", "Processos"],
    kpis: ["Engajamento"],
  },
];

// Converte "dd/mm/aaaa" -> Date
const parsePtBrDate = (s: string): Date => {
  const [dd, mm, yyyy] = s.split("/").map(Number);
  return new Date(yyyy, (mm ?? 1) - 1, dd ?? 1);
};

export default function GestaoIniciativas() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<{
    categories: string[];
    statuses: string[];
    kpis: string[];
    startDate: Date | null;
    endDate: Date | null;
  }>({
    categories: [],
    statuses: [],
    kpis: [],
    startDate: null,
    endDate: null,
  });

  const navigate = useNavigate();

  const filteredInitiatives = mockInitiatives.filter((initiative) => {
    const matchesSearch = initiative.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      filters.categories.length === 0 ||
      initiative.categories.some((c) => filters.categories.includes(c));

    const matchesStatus =
      filters.statuses.length === 0 || filters.statuses.includes(initiative.status);

    const matchesKpis =
      filters.kpis.length === 0 ||
      initiative.kpis.some((k) => filters.kpis.includes(k));

    const date = parsePtBrDate(initiative.submissionDate);
    const matchesDate =
      (!filters.startDate || date >= filters.startDate) &&
      (!filters.endDate || date <= filters.endDate);

    return matchesSearch && matchesCategory && matchesStatus && matchesKpis && matchesDate;
  });

  function slugify(text: string) {
    return text
        .toLowerCase()
        .normalize("NFD") // remove acentos
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
    }


  return (
    <>
      <PageHeader />
      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 5, md: 8 }, mt: 6 }}>
        <Box mb={3}>
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar iniciativas..."
          />
        </Box>

        <Grid container spacing={5} alignItems="flex-start">
          {/* Coluna Esquerda */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ width: "100%", overflow: "hidden" }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#2C3E71" }}>
                    <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                      Data de Submissão
                    </TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                      Status
                    </TableCell>
                    <TableCell sx={{ color: "#fff", fontWeight: "bold" }}>
                      Título da Iniciativa
                    </TableCell>
                    <TableCell />
                  </TableRow>
                </TableHead>
                <TableBody>
                    {filteredInitiatives.map((initiative) => (
                        <TableRow
                        key={initiative.id}
                        hover
                        sx={{ cursor: "pointer" }}
                        onClick={() => navigate(`/gerenciar-portifolio/gerenciar-iniciativas/${slugify(initiative.title)}?id=${initiative.id}`)}
                        >
                        <TableCell>{initiative.submissionDate}</TableCell>
                        <TableCell>
                            <Box
                            sx={{
                                display: "inline-block",
                                px: 2,
                                py: 0.5,
                                borderRadius: "16px",
                                fontWeight: "bold",
                                fontSize: "0.875rem",
                                color: "#2C3E71",
                                backgroundColor: "#FFD862",
                            }}
                            >
                            {initiative.status}
                            </Box>
                        </TableCell>
                        <TableCell>{initiative.title}</TableCell>
                        <TableCell align="right">
                            <IconButton>
                            <ArrowForwardIosIcon fontSize="small" />
                            </IconButton>
                        </TableCell>
                        </TableRow>
                    ))}
                    {filteredInitiatives.length === 0 && (
                        <TableRow>
                        <TableCell colSpan={4}>
                            <Typography variant="body2" color="text.secondary">
                            Nenhuma iniciativa encontrada.
                            </Typography>
                        </TableCell>
                        </TableRow>
                    )}
                </TableBody>
              </Table>
            </Paper>
          </Grid>

          {/* Coluna Direita */}
          <Grid item xs={12} md={4}>
            <InitiativeFilter
              categories={["Inovação", "Tecnologia", "Processos"]}
              statuses={["Pendente", "Em andamento", "Concluída"]}
              kpis={["ROI", "Engajamento", "Satisfação"]}
              onFilterChange={setFilters}
            />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
