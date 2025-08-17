import React from 'react';
import { Typography, Box } from '@mui/material';

interface TextContentProps {
  title: string;
  description: string;
}

export const TextContent: React.FC<TextContentProps> = ({ title, description }) => {
  return (
    <Box>
      <Typography variant="h6" sx={{ mt: 1, fontWeight: 'bold' }}>
        {title}
      </Typography>

      <Typography variant="body1" sx={{ mb: 1, mt: 1}}>
        {description}
      </Typography>
    </Box>
  );
};

export default TextContent;