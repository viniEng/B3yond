// src/pages/Initiatives.tsx
import { Box, Typography } from '@mui/material';
import { InitiativeCard } from '../../../shared/components/InitiativeCard';

export const InitivativePage = () => {
  return (
    <Box sx={{ p: 4 }}>
      <InitiativeCard
        avatarUrl="https://example.com/avatar.jpg"
        name="John Doe"
        username="johndoe"
        title="Save the Rainforest"
        description="An initiative to protect and preserve the rainforest.asdadsasdaaasdddddddddddddddasd"
        categories={['Environment', 'Conservation']}
      />
    </Box>
  );
};

export default InitivativePage;