import { Dialog, DialogContent, DialogTitle, Box, TextField, Button, MenuItem } from "@mui/material";
import { useState } from "react";

export default function CreateIdeaDialog({
  open, onClose, onCreate, categories
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (p: { titulo: string; descricao?: string; categoria?: string }) => Promise<void>;
  categories: string[];
}) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");

  const submit = async () => {
    await onCreate({ titulo, descricao, categoria: categoria || undefined });
    setTitulo(""); setDescricao(""); setCategoria("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Publicar ideia</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="Título da ideia" value={titulo} onChange={e => setTitulo(e.target.value)} fullWidth />
          <TextField label="Compartilhe sua ideia..." value={descricao} onChange={e => setDescricao(e.target.value)} fullWidth multiline minRows={5}/>
          <TextField label="Categoria" select value={categoria} onChange={e => setCategoria(e.target.value)}>
            <MenuItem value="">(Sem categoria)</MenuItem>
            {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <Button variant="contained" onClick={submit} sx={{ alignSelf: 'flex-end' }}>Publicar ideia</Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
