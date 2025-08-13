import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useLocation } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Links principais
  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Iniciativas', href: '/iniciativas' },
    { label: 'Fórum de ideias', href: '/forum' },
    { label: 'Minhas contribuições', href: '/minhas-contribuicoes' },
  ];

  return (
    <AppBar 
      position="static"
      sx={{
        backgroundColor: '#001769',
        borderBottom: '2px solid #2C3E71',
        boxShadow: 'none' // remove sombra padrão
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>

        {/* Grupo: Logo + Links */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 8, ml: 4, mr: 4 }}>
          <img src="/b3-negativo.svg" alt="Logo" style={{ height: 70 }} />

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 6 }}>
            {navLinks.map(link => (
              <Button
                key={link.href}
                href={link.href}
                sx={{
                  color: location.pathname === link.href ? '#FFD862' : '#fff',
                  textTransform: 'none',
                }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            height: 70,
            borderRight: '1px solid #2C3E71',
            display: { xs: 'none', md: 'block' },
          }}
        />
        {/* Botões à direita */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 6, mr: 6 }}>
          <Button
            sx={{
              backgroundColor: '#FFD862',
              color: '#001769',
              borderRadius: 5,
              pl: 3,
              pr: 3,
              '&:hover': { backgroundColor: '#e6c14f' },
            }}
            href="/minha-conta"
          >
            <b>Minha conta  </b>
          </Button>
          <Button
            href="/logout"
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

        {/* Menu hambúrguer no mobile */}
        <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
          <IconButton
            size="large"
            edge="end"
            color="inherit"
            aria-label="menu"
            onClick={handleMenuOpen}
          >
            <MenuIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            {navLinks.map(link => (
              <MenuItem
                key={link.href}
                onClick={handleMenuClose}
                component="a"
                href={link.href}
                sx={{
                  color: location.pathname === link.href ? '#FFD862' : 'inherit',
                }}
              >
                {link.label}
              </MenuItem>
            ))}
            <MenuItem component="a" href="/minha-conta">Minha conta</MenuItem>
            <MenuItem component="a" href="/logout">Sair</MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
