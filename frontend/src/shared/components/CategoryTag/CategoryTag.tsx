import React from 'react';
import { Chip } from '@mui/material';

interface CategoryTagProps {
  label: string;
}

export const CategoryTag: React.FC<CategoryTagProps> = ({ label }) => {
  return (
    <Chip
      label={label}
      sx={{
        backgroundColor: 'white',
        color: '#172E7A',
        border: '1px solid #172E7A',
        fontWeight: 500,
      }}
      size="small"
    />
  );
};

export default CategoryTag;