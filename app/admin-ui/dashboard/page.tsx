"use client";
import React from 'react';
import { Box, Typography } from '@mui/material';

export default function DashboardPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" fontWeight={700} mb={2}>
        Admin Dashboardxx
      </Typography>
      <Typography variant="body1">
        Welcome to the admin dashboard! Here you can view stats, manage users, posts, and more.
      </Typography>
    </Box>
  );
}
