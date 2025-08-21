import React from 'react';
import {
  AppBar, Toolbar, Box, Button, IconButton, Menu, MenuItem
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../features/auth/hooks/useAuth'; 

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenuOpen  = (e: React.MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const navLinks = [
    { label: 'Home',          to: '/app' },
    { label: 'Iniciativas',   to: '/iniciativas' },
    { label: 'Fórum de ideias', to: '/forum-ideias' },
    { label: 'Minhas contribuições', to: '/minhas-contribuicoes' },
    { label: 'Gerenciar portfólio', to: '/gerenciar-portifolio' },
  ];

  const onLogout = async () => {
    handleMenuClose();
    await logout();              
    navigate('/login', { replace: true });
  };

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: '#001769',
        borderBottom: '1px solid #2C3E71',
        boxShadow: 'none',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>

        {/* Logo + Links */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 8, ml: 4, mr: 4 }}>
          <img src="/b3-negativo.svg" alt="Logo" style={{ height: 70 }} />

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 6 }}>
            {navLinks.map(link => (
              <Button
                key={link.to}
                component={NavLink}
                to={link.to}
                // .active vem do NavLink automaticamente
                sx={{
                  color: '#fff',
                  textTransform: 'none',
                  '&.active': { color: '#FFD862' },
                }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        </Box>

        {/* Divisor visual */}
        <Box
          sx={{
            height: 70,
            borderRight: '1px solid #2C3E71',
            display: { xs: 'none', md: 'block' },
          }}
        />

        {/* Ações à direita (desktop) */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 6, mr: 6 }}>
          <Button
            component={NavLink}
            to="/profile"
            sx={{
              backgroundColor: '#FFD862',
              color: '#001769',
              borderRadius: 5,
              pl: 3, pr: 3,
              '&:hover': { backgroundColor: '#e6c14f' },
            }}
          >
            <b>Minha conta</b>
          </Button>
          <Button
            onClick={onLogout}
            sx={{
              color: '#FFD862',
              textTransform: 'none',
              borderRadius: 5,
              '&:hover': { backgroundColor: 'rgba(255, 216, 98, 0.08)' }
            }}
          >
            Sair
          </Button>
        </Box>

        {/* Mobile: menu hambúrguer */}
        <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
          <IconButton size="large" edge="end" color="inherit" aria-label="menu" onClick={handleMenuOpen}>
            <MenuIcon />
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            {navLinks.map(link => (
              <MenuItem
                key={link.to}
                component={NavLink}
                to={link.to}
                onClick={handleMenuClose}
                sx={{
                  // realce do item ativo no menu mobile
                  ...(location.pathname === link.to ? { color: '#001769', fontWeight: 700 } : {}),
                }}
              >
                {link.label}
              </MenuItem>
            ))}
            <MenuItem component={NavLink} to="/profile" onClick={handleMenuClose}>
              Minha conta
            </MenuItem>
            <MenuItem onClick={onLogout}>Sair</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;