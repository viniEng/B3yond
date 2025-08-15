import React from 'react';
import { Avatar, Box, Typography } from '@mui/material';

interface UserHeaderProps {
  avatarUrl: string;
  name: string;
  username: string;
}

export const UserHeader: React.FC<UserHeaderProps> = ({ avatarUrl, name, username }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <Avatar src={avatarUrl} alt={name} sx={{ width: 48, height: 48, mr: 2 }} />
      <Box>
        <Typography variant="subtitle1" fontWeight="bold">
          {name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          @{username}
        </Typography>
      </Box>
    </Box>
  );
};

export default UserHeader;