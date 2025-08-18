import React from 'react';
import { Box, Typography, Paper, IconButton, Button } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

export const IdeasSection: React.FC = () => {
  const mockIdeias = Array(3).fill({
    usuario: 'Nome do usuário',
    titulo: 'Título da ideia',
    descricao:
      'Pequenas descrição da ideia. Pequenas descrição da ideia. Pequenas descrição da ideia.',
    curtidas: 9,
    comentarios: 12,
  });

  return (
    <Box sx={{ backgroundColor: '#001769', color: '#fff', p: 6 }}>
      <Typography variant="h5" fontWeight="bold" align="center">
        Ideias mais relevantes
      </Typography>
      <Typography variant="body1" align="center" sx={{ opacity: 0.8, mb: 4 }}>
        As ideias mais curtidas do fórum da B3
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
        <IconButton sx={{ color: '#FFD862' }}>
          <ArrowBackIosNewIcon />
        </IconButton>

        {mockIdeias.map((ideia, i) => (
          <Paper
            key={i}
            sx={{
              p: 3,
              backgroundColor: '#172E7A',
              color: '#fff',
              width: 280,
              height: 240,
            }}
          >
            <Typography variant="body2" fontWeight="bold">
              {ideia.usuario}
            </Typography>
            <Typography variant="h6" sx={{ mt: 1 }}>
              {ideia.titulo}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              {ideia.descricao}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Typography variant="caption">{ideia.curtidas} curtidas</Typography>
              <Typography variant="caption">{ideia.comentarios} comentários</Typography>
            </Box>
          </Paper>
        ))}

        <IconButton sx={{ color: '#FFD862' }}>
          <ArrowForwardIosIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: '#FFD862', color: '#001769', fontWeight: 'bold' }}
        >
          VER TODAS AS IDEIAS
        </Button>
      </Box>
    </Box>
  );
};
