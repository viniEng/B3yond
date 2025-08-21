// src/app/screens/AppHome.tsx
import { useAuth } from '../../features/auth';
import { Box, Button, Container, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

// Seções conectadas ao back:
import { InitiativesSection } from '../../shared/components/Home/InitiativesSection';
import { IdeasSection } from '../../shared/components/Home/IdeasSection';
import { InnovatorsSection } from '../../shared/components/Home/InnovatorsSection';

export default function AppHome() {
  const { user, signOut, refresh } = useAuth();

  if (user === undefined) {
    return <main><Container sx={{ py: 6 }}><Typography>Carregando…</Typography></Container></main>;
  }

  if (!user) {
    return (
      <main>
        <Container sx={{ py: 6 }}>
          <Typography variant="h5" fontWeight={800} gutterBottom>
            Sem sessão
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Faça login para acessar a área autenticada.
          </Typography>
          <Button component={RouterLink} to="/login" variant="contained">
            Ir para login
          </Button>
        </Container>
      </main>
    );
  }

  return (
    <main>
      {/* Faixa de boas-vindas mantendo o visual do app */}
      <Box sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', py: 4, mb: 2 }}>
        <Container>
          <Typography variant="h4" fontWeight={800}>
            Bem-vindo, {user.nome}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.85 }}>
            ID: {user.id}
          </Typography>
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <Button onClick={refresh} variant="outlined" color="inherit">Recarregar</Button>
            <Button onClick={signOut} variant="contained" color="warning">Sair</Button>
          </Box>
        </Container>
      </Box>

      {/* Seções: últimas iniciativas, ideias relevantes e ranking */}
      <InitiativesSection />
      <IdeasSection />
      <InnovatorsSection />
    </main>
  );
}
