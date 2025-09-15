import { Outlet, useLocation } from 'react-router-dom';
import { CssBaseline, Box } from '@mui/material';
import { AuthProvider } from '../features/auth/hooks/useAuth'; 
import Navbar from '../shared/components/Navbar/Navbar';              

export default function RootLayout() {
  const { pathname } = useLocation();

  // Esconde o navbar em páginas públicas (login)
  const hideNavbar = pathname.startsWith('/login') 

  return (
    <AuthProvider>
      <CssBaseline />
      {!hideNavbar && <Navbar />}
      <Box component="main">
        <Outlet />
      </Box>
    </AuthProvider>
  );
}
