import { useEffect, useMemo, useState } from "react";
import { Box, Grid, Container, Button, Pagination, Stack, Typography } from "@mui/material";
import { PageHeader } from "../../../shared/components/PageHeader";
import { SearchInput } from "../../../shared/components/SearchInput";
import InitiativeFilter from "../../iniciativas/components/InitiativeFilter";
import IdeaCard from "../components/IdeiaCard";
import CreateIdeaDialog from "../components/CreateIdeiaDialog";
import { listarIdeias, criarIdeia, iniciarMisskeyAuth } from "../services/api";
import { CATEGORIAS_PADRAO } from "../../iniciativas/categorias"; // ou um arquivo novo para ideias
import { useNavigate } from "react-router-dom";

function useDebounce<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export default function IdeasFeedPage() {
  const nav = useNavigate();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ categories: [] as string[], startDate: null as Date | null, endDate: null as Date | null });
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [openCreate, setOpenCreate] = useState(false);

  const debouncedSearch = useDebounce(search, 350);
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const r = await listarIdeias({
          q: debouncedSearch || undefined,
          categories: filters.categories.length ? filters.categories : undefined,
          from: filters.startDate ? toIsoDay(filters.startDate) : undefined,
          to: filters.endDate ? toIsoDay(filters.endDate) : undefined,
          page, pageSize, includeStats: true,
        });
        if (!alive) return;
        setItems(r.items);
        setTotal(r.total);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [debouncedSearch, filters, page]);

  const onCreate = async (p: { titulo: string; descricao?: string; categoria?: string }) => {
    try {
      await criarIdeia(p);
      setPage(1);
      // reconsulta automática pelo effect
    } catch (e: any) {
      // 403 no_misskey_account => peça para conectar Misskey e tente de novo
      if (String(e?.message || "").includes("no_misskey_account")) {
        const r = await iniciarMisskeyAuth();
        window.location.href = r.url; // abre o fluxo MiAuth
      }
    }
  };

  return (
    <>
      <PageHeader />

      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 5, md: 8 }, mt: 6 }}>
        <Grid container spacing={5}>
          <Grid item xs={12} md={8}>
            <SearchInput value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Procurar ideias..." />

            {loading && <Typography variant="body2" sx={{ opacity: .7, mb: 2 }}>Carregando…</Typography>}

            {items.map(it => (
              <Box key={it.id} sx={{ mb: 3 }}>
                <IdeaCard
                  avatarUrl={it.author?.avatarUrl}
                  name={it.author?.name}
                  username={it.author?.username}
                  title={it.title}
                  description={it.description}
                  category={it.category}
                  stats={it.stats}
                  
                  to={`/ideias/${it.id}`} 
                />
              </Box>
            ))}

            <Stack alignItems="center" sx={{ mt: 3 }}>
              <Pagination count={totalPages} page={page} onChange={(_e, p) => setPage(p)} color="primary" />
            </Stack>
          </Grid>

          <Grid item xs={12} md={4}
            sx={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
            <Button
              variant="contained"
              onClick={() => setOpenCreate(true)}
              sx={{ backgroundColor: '#FFD862', color: '#001769', borderRadius: 5, pl: 3, pr: 3, mb: 6,
                    '&:hover': { backgroundColor: '#e6c14f' } }}
            >
              + Publicar ideia
            </Button>

            <InitiativeFilter
              categories={CATEGORIAS_PADRAO}
              statuses={[]}    // oculto pelo patch do componente
              kpis={[]}        // oculto
              onFilterChange={(f: any) => { setFilters({ categories: f.categories, startDate: f.startDate, endDate: f.endDate }); setPage(1); }}
            />
          </Grid>
        </Grid>
      </Container>

      <CreateIdeaDialog
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreate={onCreate}
        categories={CATEGORIAS_PADRAO}
      />
    </>
  );
}

function toIsoDay(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}
