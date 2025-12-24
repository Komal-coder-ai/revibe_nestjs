"use client";
import React, { ReactNode } from 'react';
import { Box, AppBar, Toolbar, Typography, Button } from '@mui/material';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout({ children }: { children?: ReactNode }) {
  const handleLogout = () => {
    localStorage.removeItem('adminAccessToken');
    localStorage.removeItem('adminRefreshToken');
    window.location.href = '/admin-ui';
  };

  return (
    <Box minHeight="100vh" width="100vw" sx={{ bgcolor: '#f4f6fa', overflowX: 'hidden' }}>
      <AppBar position="sticky" color="primary" elevation={2}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, letterSpacing: 1 }}>
            Admin Panel
          </Typography>
          <Button color="inherit" onClick={handleLogout} sx={{ fontWeight: 600 }}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Box display="flex" minHeight="calc(100vh - 64px)" sx={{ mt: 0 }}>
        <Box sx={{ width: 240, minHeight: 'calc(100vh - 64px)', bgcolor: 'white', boxShadow: 2, position: 'fixed', top: 64, left: 0, zIndex: 1100 }}>
          <AdminSidebar selected={'dashboard'} onSelect={() => {}} />
        </Box>
        <Box sx={{ flex: 1, ml: { xs: 0, sm: '240px' }, pl: { xs: 0, sm: 4 }, width: '100%' }}>
          <Box sx={{ pt: 4, width: '100%' }}>
            {/* children will be AdminDashboard or other page content, as routed */}
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
