import { useNavigate } from "react-router-dom";
import { Button } from "@mui/material";

export const IniciativasPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Button
        variant="contained"
        sx={{
          backgroundColor: "#FFD700",
          borderRadius: "30px",
          color: "#000",
          fontWeight: "bold",
          "&:hover": { backgroundColor: "#FFC107" },
        }}
        onClick={() => navigate("/iniciativas/nova")}
      >
        + Cadastrar Iniciativa
      </Button>
    </>
  );
};
