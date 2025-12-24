import React from 'react';
import { Box, Typography } from '@mui/material';

export default function AdminDashboard() {
  return (
    <Box textAlign="center" py={6}>
      <Typography variant="h4" fontWeight={700} mb={2} sx={{ color: '#000' }}>
        Welcome to the Admin Dashboard
      </Typography>
      <Typography variant="body1" sx={{ color: '#000' }}>
        Use the sidebar to navigate between Dashboard and Profile.
      </Typography>
    </Box>
  );
}
