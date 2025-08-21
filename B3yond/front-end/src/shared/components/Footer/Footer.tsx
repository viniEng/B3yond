import React from "react";
import { Box, Typography, Link } from "@mui/material";

export const Footer: React.FC = () => {
  return (
    <>
      <Box
        component="footer"
        sx={{
            bgcolor: "#1E2023",
            color: "white",
            py: 6,
            textAlign: "center",
            mt: "auto",
        }}
        >
        <Typography variant="body2" sx={{fontSize: "0.8rem"}}>
            © {new Date().getFullYear()} Pantanal.dev – Projeto desenvolvido por
            alunos da UFMS para fins acadêmicos no contexto do desafio da B3.
            Todos os direitos reservados.
        </Typography>
        </Box>
    </>
    );
};

export default Footer;
