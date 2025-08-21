import React from "react";
import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
// Assumindo que o PageHeader está em um caminho similar ao do outro componente
import { PageHeader } from "../../../shared/components/PageHeader";

export default function GerenciarPortifolio() {
  return (
    // Container principal da página
    <Box>
      <PageHeader />

      {/* Container para posicionar o card */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          // Adiciona um padding para dar espaço do header e das laterais
          p: { xs: 2, sm: 4, md: 8 }
        }}
      >
        {/* O Card customizado */}
        <Box
          sx={{
            backgroundColor: "#2C3E71",
            padding: 5,
            boxShadow: 3,
            width: '100%',
          }}
        >
          <Typography variant="h5" component="h1" sx={{ color: "white", mb: 3 }}>
            Acompanhe, avalie e administre com eficiência as iniciativas de inovação submetidas pelos colaboradores da Bolsa do Brasil. 
          </Typography>
          
          {/* Botão estilizado */}
          <Button
            component={Link}
            to="/gerenciar-portifolio/gerenciar-iniciativas"
            variant="contained"
            size="large"
            sx={{
              backgroundColor: "#E1E1E1",
              color: "#001769",
              fontWeight: "bold",
              "&:hover": {
                backgroundColor: "#cccccc",
              },
              borderRadius: 0,
              boxShadow: 0,
            }}
          >
            GERENCIAR INICIATIVAS
          </Button>
        </Box>
      </Box>
    </Box>
  );
}