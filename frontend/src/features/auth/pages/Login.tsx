// src/features/auth/pages/Login.tsx
import { useAuth } from '../hooks/useAuth';
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Typography,
  Link as MuiLink,
} from '@mui/material';
import { Link } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function LoginPage() {
  const { loginWithMisskey } = useAuth();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        py: { xs: 4, sm: 6 },
        backgroundColor: '#0b1020',
        backgroundImage:
          'linear-gradient(rgba(11,16,32,.8), rgba(11,16,32,.8)), url(../../../../public/b3-fundo-login.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={4}
          alignItems="stretch"
          sx={{
            // borda externa “macro”
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 4,
            p: { xs: 0, md: 2 },
            background: 'rgba(255,255,255,0.03)',
          }}
        >
          {/* Lado esquerdo - “hero” */}
          <Grid item xs={12} md={7}>
            <Box
              sx={{
                height: '100%',
                borderRadius: 3,
                p: { xs: 3, md: 6 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                color: 'white',
              }}
            >
              <Typography
                variant="h2"
                sx={{ fontWeight: 800, mb: 2, letterSpacing: 0.5 }}
              >
                Sua próxima grande iniciativa começa aqui.
              </Typography>
              <Typography variant="h6" sx={{ opacity: 0.85 }}>
                Acompanhe, experimente e co-crie com a B3. Entre com sua conta
                Misskey e avance.
              </Typography>
            </Box>
          </Grid>

          {/* Lado direito - card de login */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                backgroundColor: 'background.paper',
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
                Acesse sua conta
              </Typography>

              <Button
                fullWidth
                size="large"
                variant="contained"
                onClick={loginWithMisskey}
                endIcon={<ArrowForwardIcon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  py: 1.5,
                }}
              >
                Entrar com o Misskey · MiAuth
              </Button>

              <Typography
                variant="body2"
                sx={{ mt: 3, color: 'text.secondary', textAlign: 'center' }}
              >
                Ainda não tem uma conta?{' '}
                <MuiLink component={Link} to="/signup" underline="hover">
                  Crie uma
                </MuiLink>
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
