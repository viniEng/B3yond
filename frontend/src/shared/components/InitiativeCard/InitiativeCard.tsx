import React from 'react';
import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { UserHeader } from '../UserHeader';
import { CategoryTag } from '../CategoryTag';

interface InitiativeCardProps {
  avatarUrl: string;
  name: string;
  username: string;
  title: string;
  description: string;
  categories: string[];
  onClick?: () => void;
}

export const InitiativeCard: React.FC<InitiativeCardProps> = ({
  avatarUrl,
  name,
  username,
  title,
  description,
  categories,
  onClick,
}) => {
  return (
    <Card 
      sx={{ display: 'flex', alignItems: 'center', p: 2, cursor: 'pointer' }}
      onClick={onClick}
    >
      <CardContent sx={{ flex: 1 }}>
        <UserHeader avatarUrl={avatarUrl} name={name} username={username} />
        
        <Typography variant="h6" sx={{ mt: 2, fontWeight: 'bold' }}>
          {title}
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {description}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <CategoryTag key={cat} label={cat} />
          ))}
        </Box>
      </CardContent>

      <Box sx={{ display: 'flex', alignItems: 'center', pr: 1 }}>
        <IconButton edge="end">
          <ArrowForwardIosIcon fontSize="small" />
        </IconButton>
      </Box>
    </Card>
  );
};

export default InitiativeCard;
