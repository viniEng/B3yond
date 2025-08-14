import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import { getOptions, getProfile, saveProfile, Sector } from '../services/api';

export default function ProfilePage() {
  const nav = useNavigate();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [setorId, setSetorId] = useState<string | ''>('');
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const [opts, prof] = await Promise.all([getOptions(), getProfile()]);
        if (!alive) return;

        setSectors(opts.sectors ?? []);
        if (prof) {
          setNome(prof.nome ?? '');
          setEmail(prof.email ?? '');
          setSetorId(prof.setorId ?? '');
        }
      } catch {
        if (alive) setError('Falha ao carregar seu perfil.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await saveProfile({
        nome: nome.trim(),
        email: email.trim(),
        setorId: setorId || null,
      });
      nav('/app', { replace: true });
    } catch {
      setError('Não foi possível salvar seu perfil.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Box sx={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">
            Carregando…
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="sm">
        <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Complete seu perfil
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Essas informações ajudam a personalizar sua experiência.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={onSubmit} noValidate>
            <TextField
              label="Nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              fullWidth
              required
              margin="normal"
              placeholder="Seu nome"
              autoComplete="name"
            />

            <TextField
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
              margin="normal"
              placeholder="voce@empresa.com"
              autoComplete="email"
            />

            <FormControl fullWidth margin="normal">
              <InputLabel id="setor-label">Setor</InputLabel>
              <Select
                labelId="setor-label"
                label="Setor"
                value={setorId}
                onChange={(e) => setSetorId(e.target.value as string)}
                displayEmpty
              >
                <MenuItem value="">
                  <em>Selecione…</em>
                </MenuItem>
                {sectors.map((s) => (
                  <MenuItem key={s.id} value={s.id}>
                    {s.nome}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={saving}
                fullWidth
              >
                {saving ? 'Salvando…' : 'Salvar'}
              </Button>
              <Button
                variant="text"
                size="large"
                color="inherit"
                disabled={saving}
                onClick={() => nav('/app')}
                fullWidth
              >
                Cancelar
              </Button>
            </Stack>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
