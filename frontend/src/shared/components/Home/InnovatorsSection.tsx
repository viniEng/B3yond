import React from 'react';
import { Box, Typography, Paper, Avatar } from '@mui/material';

const cores = ['#FFFACD', '#D3D3D3', '#FFDAB9', '#ffffff', '#ffffff'];

export const InnovatorsSection: React.FC = () => {
  const mockRanking = Array(5).fill({
    nome: 'Nome do usuário',
    username: '@usuario',
    contribuições: 'XX',
    comentários: 'XX',
    ideias: 'XX',
    iniciativas: 'XX',
  });

  return (
    <Box
      sx={{
        p: 6,
        background: 'url(/grafico-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Typography variant="h5" fontWeight="bold" align="center" color="white">
        Funcionários mais Inovadores
      </Typography>
      <Typography variant="body1" align="center" sx={{ opacity: 0.8, color: '#fff', mb: 4 }}>
        Os funcionários mais engajados na área de Inovação da B3
      </Typography>

      {mockRanking.map((user, i) => (
        <Paper
          key={i}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: cores[i],
            mb: 1,
            p: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6">{i + 1}</Typography>
            <Avatar />
            <Box>
              <Typography fontWeight="bold">{user.nome}</Typography>
              <Typography variant="body2">{user.username}</Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 3 }}>
            <Typography variant="body2">{user.contribuições} Contribuições</Typography>
            <Typography variant="body2">{user.comentários} Comentários</Typography>
            <Typography variant="body2">{user.ideias} Ideias</Typography>
            <Typography variant="body2">{user.iniciativas} Iniciativas</Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
};
