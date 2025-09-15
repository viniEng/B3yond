// src/shared/components/UserHeader.tsx
import React from 'react';
import { Avatar, Box, Typography } from '@mui/material';

export interface UserHeaderProps {
  avatarUrl?: string | null;
  name?: string | null;
  username?: string | null;
}

export const UserHeader: React.FC<UserHeaderProps> = ({ avatarUrl, name, username }) => {
  const displayName = name ?? '—';
  const handle = (username ?? '—').replace(/^@/, ''); // evita @@
  const avatarSrc = avatarUrl ?? undefined;           // Avatar aceita undefined

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <Avatar src={avatarSrc} alt={displayName} sx={{ width: 48, height: 48, mr: 2 }}>
        {(!avatarSrc && displayName) ? displayName.charAt(0).toUpperCase() : null}
      </Avatar>
      <Box>
        <Typography variant="subtitle1" fontWeight="bold">
          {displayName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          @{handle}
        </Typography>
      </Box>
    </Box>
  );
};

export default UserHeader;
