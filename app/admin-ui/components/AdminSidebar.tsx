import React from 'react';
import Link from 'next/link';
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';


export type AdminSidebarTab = 'dashboard' | 'profile' | 'userlist';

interface AdminSidebarProps {
  selected: AdminSidebarTab;
  onSelect: (tab: AdminSidebarTab) => void;
}

const tabs: { label: string; icon: React.ReactNode; value: AdminSidebarTab; href: string }[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, value: 'dashboard', href: '/dashboard' },
  { label: 'Profile', icon: <PersonIcon />, value: 'profile', href: '/profile' },
  { label: 'User List', icon: <GroupIcon />, value: 'userlist', href: '/userlist' },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({ selected, onSelect }) => {
  return (
    <Box sx={{ width: 220, bgcolor: 'white', height: '100%', borderRadius: 3, boxShadow: 2, p: 2 }}>
      <Box sx={{ mb: 2, textAlign: 'center' }}>
        <Typography variant="subtitle1" fontWeight={700} noWrap>
          Admin
        </Typography>
      </Box>
      <Divider sx={{ mb: 2 }} />
      <List>
        {tabs.map(tab => (
          <ListItem disablePadding key={tab.value}>
            <ListItemButton
              component={Link}
              href={tab.href}
              selected={selected === tab.value}
            >
              <ListItemIcon>{tab.icon}</ListItemIcon>
              <ListItemText
                primary={
                  <Typography component="span" sx={{ color: '#222', fontWeight: 500, fontSize: 16 }}>
                    {tab.label}
                  </Typography>
                }
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default AdminSidebar;
