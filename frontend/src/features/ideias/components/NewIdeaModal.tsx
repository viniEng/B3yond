import React, { useState } from "react";
import {
  Modal,
  Box,
  TextField,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from "@mui/material";
import { UserHeader } from "../../../shared/components/UserHeader"; // ajuste conforme o path real

interface UserHeaderProps {
  avatarUrl: string;
  name: string;
  username: string;
}

interface NewIdeaModalProps {
  open: boolean;
  onClose: () => void;
  user: UserHeaderProps;
  categories: string[];
  onSubmit: (idea: { title: string; content: string; category: string }) => void;
}

const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '90%', sm: '70%', lg: '50%' },
  bgcolor: 'background.paper',
  borderRadius: 2,
  boxShadow: 24,
  p: 3,
  maxHeight: '90vh',
  overflowY: 'auto'
};

const NewIdeaModal: React.FC<NewIdeaModalProps> = ({ open, onClose, user, categories, onSubmit }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = () => {
    if (!title || !content || !category) return;
    onSubmit({ title, content, category });
    setTitle("");
    setContent("");
    setCategory("");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        {/* User Header */}
        <Box mb={2}>
          <UserHeader
            avatarUrl={user.avatarUrl}
            name={user.name}
            username={user.username}
          />
        </Box>

        {/* Título */}
        <TextField
          fullWidth
          label="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          sx={{ mb: 2 }}
        />

        {/* Conteúdo */}
        <TextField
          fullWidth
          label="Conteúdo"
          multiline
          minRows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          sx={{ mb: 2 }}
        />

        {/* Categoria */}
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>Categoria</InputLabel>
          <Select
            value={category}
            label="Categoria"
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Botão publicar alinhado à direita */}
        <Box display="flex" justifyContent="flex-end">
          <Button variant="contained" color="primary" onClick={handleSubmit} sx={{ backgroundColor: '#2C3E71 ', px: 2 }}>
            Publicar ideia
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default NewIdeaModal;
