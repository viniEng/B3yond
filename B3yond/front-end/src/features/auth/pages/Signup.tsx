import { useState } from 'react';
import {
  Box, Container, Grid, Paper, Typography,
  TextField, Button, Alert, Link as MuiLink
} from '@mui/material';
import { Link } from 'react-router-dom';
import { api } from '../../../shared/http/client';

type StartSignupResp = {
  pendingUserId: string;
  inviteCode: string;
  signupUrl: string;
};

export default function SignupPage() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [loadingStart, setLoadingStart] = useState(false);
  const [loadingConnect, setLoadingConnect] = useState(false);
  const [pendingUserId, setPendingUserId] = useState<string | null>(localStorage.getItem('pendingUserId'));
  const [signupUrl, setSignupUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoadingStart(true);
    try {
      const resp = await api.post<StartSignupResp>('/auth/signup/start', { nome, email });
      localStorage.setItem('pendingUserId', resp.pendingUserId);
      setPendingUserId(resp.pendingUserId);
      setSignupUrl(resp.signupUrl);

      // Abre tela de cadastro do Misskey com o convite
      window.open(resp.signupUrl, '_blank', 'noopener');

      setMsg('Convite gerado! Finalize seu cadastro no Misskey na aba que abriu e depois clique em "Conectar com Misskey".');
    } catch (e: any) {
      setErr(e?.message ?? 'Falha ao iniciar cadastro.');
    } finally {
      setLoadingStart(false);
    }
  };

  const handleConnectMisskey = async () => {
    if (!pendingUserId) {
      setErr('Nenhum pendingUserId encontrado. Inicie o cadastro primeiro.');
      return;
    }
    setErr(null);
    setMsg(null);
    setLoadingConnect(true);
    try {
      // Chama o start do MiAuth já amarrando ao pendingUserId
      const r = await api.post<{ url: string; sessionId: string }>('/auth/misskey/start', {
        pendingUserId
      });
      window.location.assign(r.url);
    } catch (e: any) {
      setErr(e?.message ?? 'Falha ao conectar com Misskey.');
    } finally {
      setLoadingConnect(false);
    }
  };

  const resetPending = () => {
    localStorage.removeItem('pendingUserId');
    setPendingUserId(null);
    setSignupUrl(null);
    setMsg(null);
    setErr(null);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', alignItems: 'center' }}>
      <Container maxWidth="md">
        <Grid container spacing={4}>
          <Grid item xs={12} md={7}>
            <Typography variant="h3" fontWeight={700} gutterBottom>
              Criar conta
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Vamos começar com seu nome e e-mail. Geraremos um convite e abriremos o Misskey
              para finalizar seu cadastro. Depois, você volta e conecta sua conta.
            </Typography>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Seus dados básicos
              </Typography>

              {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
              {msg && <Alert severity="info" sx={{ mb: 2 }}>{msg}</Alert>}

              <Box component="form" onSubmit={handleStart} noValidate>
                <TextField
                  label="Nome"
                  fullWidth
                  margin="normal"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
                <TextField
                  label="E-mail corporativo"
                  type="email"
                  fullWidth
                  margin="normal"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{ mt: 2 }}
                  disabled={loadingStart}
                >
                  {loadingStart ? 'Gerando convite…' : 'Gerar convite e abrir Misskey'}
                </Button>
              </Box>

              {pendingUserId && (
                <>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={handleConnectMisskey}
                    disabled={loadingConnect}
                  >
                    {loadingConnect ? 'Redirecionando…' : 'Conectar com Misskey (MiAuth)'}
                  </Button>

                  <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                    pendingUserId: {pendingUserId}{signupUrl ? ' • convite gerado' : ''}
                  </Typography>

                  <Button
                    color="inherit"
                    size="small"
                    sx={{ mt: 1 }}
                    onClick={resetPending}
                  >
                    Limpar estado de cadastro
                  </Button>
                </>
              )}

              <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
                Já tem conta?{' '}
                <MuiLink component={Link} to="/login" underline="hover">
                  Entrar
                </MuiLink>
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
