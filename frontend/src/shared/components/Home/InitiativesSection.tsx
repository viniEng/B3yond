import React from 'react';
import { Box, Typography, Button, Grid, Paper } from '@mui/material';
import { CategoryTag } from '../CategoryTag';

export const InitiativesSection: React.FC = () => {
  const mockIniciativas = Array(4).fill({
    usuario: 'Nome do usuário',
    titulo: 'Este é o título da iniciativa',
    descricao: 'Pequena descrição da ideia. Pequena descrição da ideia. Pequena descrição da ideia.',
    categorias: ['Categoria 1', 'Categoria 1', 'Categoria 1']
  });

  return (
    <Box sx={{ backgroundColor: '#f8f8f8', p: 6 }}>
      <Typography variant="h5" fontWeight="bold" align="center">
        Últimas iniciativas
      </Typography>
      <Typography variant="body1" align="center" sx={{ color: '#777', mb: 4 }}>
        As iniciativas mais recentes em andamento
      </Typography>

      <Grid container spacing={3} justifyContent="center">
        {mockIniciativas.map((ini, index) => (
          <Grid item xs={12} md={5} key={index}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                {ini.usuario}
              </Typography>
              <Typography variant="h6" sx={{ mt: 1 }}>
                {ini.titulo}
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {ini.descricao}
              </Typography>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {ini.categorias.map((cat, i) => (
                  <CategoryTag key={i} label={cat} />
                ))}
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Button
          variant="contained"
          sx={{ backgroundColor: '#FFD862', color: '#001769', fontWeight: 'bold' }}
        >
          VER TODAS AS INICIATIVAS
        </Button>
      </Box>
    </Box>
  );
};
