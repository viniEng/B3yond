import { useEffect, useState } from 'react';
import { obterIniciativa, Iniciativa } from '../services/api';
import {
  Alert, Box, Chip, Container, Divider, Skeleton, Stack, Typography,
} from '@mui/material';

type Props = { id: string };

export default function IniciativaView({ id }: Props) {
  const [data, setData] = useState<Iniciativa | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const item = await obterIniciativa(id);
        if (alive) setData(item);
      } catch (e) {
        if (alive) setError('Não foi possível carregar a iniciativa.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Skeleton height={24} width={240} sx={{ mb: 2 }} />
        <Skeleton height={56} width="60%" sx={{ mb: 2 }} />
        <Skeleton height={12} width="90%" />
        <Skeleton height={12} width="80%" />
        <Skeleton height={12} width="70%" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!data) return null;

  const categorias = (data.categoria ?? '')
    .split(',')
    .map(c => c.trim())
    .filter(Boolean);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* trilha simples */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Home &gt; Iniciativas &gt; {data.titulo}
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Chip size="small" label={data.status?.toUpperCase() || 'NOVA'} color="warning" />
        {categorias.map((c) => (
          <Chip key={c} size="small" variant="outlined" label={c} />
        ))}
      </Stack>

      <Typography variant="h4" fontWeight={800} sx={{ mb: 2 }}>
        {data.titulo}
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Section title="Objetivo da iniciativa" text={data.objetivo} />
      <Section title="Descrição detalhada da iniciativa" text={data.descricao} />
      <Section title="Justificativa / Problema que será resolvido" text={data.justificativa} />
      <Section title="Stakeholders principais (os envolvidos ou impactados)" text={data.stakeholders} />
      <Section title="Prazo estimado / Cronograma preliminar" text={data.prazo} />
      <Section title="Orçamento estimado (se aplicável e conhecido)" text={data.orcamento} />
      <Section title="Indicadores de sucesso esperados (KPIs)" text={data.kpis} />
      <Section title="Inspirações (códigos de ideias)" text={data.inspiracoes} />
    </Container>
  );
}

function Section({ title, text }: { title: string; text?: string | null }) {
  if (!text) return null;
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
        {text}
      </Typography>
    </Box>
  );
}
