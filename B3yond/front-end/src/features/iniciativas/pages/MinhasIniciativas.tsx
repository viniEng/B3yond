import { useEffect, useMemo, useState } from 'react';
import { Box, Grid, Container, Button, Pagination, Stack, Typography } from '@mui/material';
import { PageHeader } from '../../../shared/components/PageHeader';
import { SearchInput } from '../../../shared/components/SearchInput';
import InitiativeCard from '../components/InitiativeCard';
import InitiativeFilter from '../components/InitiativeFilter';
import { listarMinhasIniciativas } from '../services/api';
import { listarIniciativasPublicas } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { CATEGORIAS_PADRAO } from '../categorias';

const STATUSES = ['rascunho','em_triagem','em_andamento','concluida']; // ajuste se preferir

export const InitivativePage = () => {
  const nav = useNavigate();

  // estado dos filtros/consulta
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    categories: [] as string[],
    statuses: [] as string[],
    kpis: [] as string[],          // ainda não usado no back; fica client-side por enquanto
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  // paginação
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // dados
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // debounce simples do search
  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const r = await listarIniciativasPublicas({
          q: debouncedSearch || undefined,
          statuses: filters.statuses.length ? filters.statuses : undefined,
          categories: filters.categories.length ? filters.categories : undefined,
          from: filters.startDate ? toIsoDay(filters.startDate) : undefined,
          to: filters.endDate ? toIsoDay(filters.endDate) : undefined,
          page,
          pageSize,
        });
        if (!alive) return;
        setItems(r.items);
        setTotal(r.total);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [debouncedSearch, filters.categories, filters.statuses, filters.startDate, filters.endDate, page]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  return (
    <>
      <PageHeader />

      <Container maxWidth={false} sx={{ px: { xs: 2, sm: 5, md: 8 }, mt: 6 }}>
        <Grid container spacing={5}>
          {/* Coluna esquerda (lista) */}
          <Grid item xs={12} md={8}>
            <SearchInput value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Procurar iniciativas..." />

            {loading && <Typography variant="body2" sx={{ opacity: .7, mb: 2 }}>Carregando…</Typography>}

            {items.map((it) => (
              <Box key={it.id} sx={{ mb: 3 }}>
                <InitiativeCard
                  avatarUrl={it.author?.avatarUrl || 'https://via.placeholder.com/50'}
                  name={it.author?.name || '—'}
                  username={it.author?.username || '—'}
                  title={it.title}
                  description={it.description}
                  categories={it.category ? [it.category] : []}
                  onClick={() => nav(`/iniciativas/${it.id}`)}
                />
              </Box>
            ))}

            <Stack alignItems="center" sx={{ mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_e, p) => setPage(p)}
                color="primary"
              />
            </Stack>
          </Grid>

          {/* Coluna direita (botão + filtro) */}
          <Grid item xs={12} md={4}
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
            <Button
              variant="contained"
              onClick={() => nav('/iniciativas/nova')}
              sx={{
                backgroundColor: '#FFD862',
                color: '#001769',
                borderRadius: 5,
                pl: 3, pr: 3, mb: 6,
                '&:hover': { backgroundColor: '#e6c14f' },
              }}
            >
              + Cadastrar Iniciativa
            </Button>

            <InitiativeFilter
              categories={CATEGORIAS_PADRAO}
              statuses={STATUSES}
              kpis={[]} // por enquanto não filtra no back
              onFilterChange={(f) => { setFilters(f); setPage(1); }}
            />
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default InitivativePage;

// --------- helpers ----------
function toIsoDay(d: Date) {
  // YYYY-MM-DD (ignora timezone)
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${da}`;
}
function useDebounce<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
