"use client";
import React, { useEffect, useState } from 'react';
import { useApiStore } from '../../store/useApiStore';
import { Box, Typography, Pagination, CircularProgress } from '@mui/material';
import CustomTable from '../../components/common/CustomTable';

interface User {
  _id: string;
  name: string;
  email: string;
  username?: string;
  countryCode?: string;
  mobile?: string;
  aadhar?: string;
  bio?: string;
  isVerified?: boolean;
  userType?: string;
  referralCode?: string;
  referredBy?: string | null;
  profileImage?: Array<{ imageUrl: string; thumbUrl: string }>;
  createdAt?: string;
}

const UserList: React.FC = () => {
  const [page, setPage] = useState(1);
  const { data, loading, error, fetchApi } = useApiStore();

  // useEffect(() => {
  //   fetchApi('adminUserList', { method: 'GET', urlParams: { page, limit: 10 } });
  // }, [fetchApi, page]);
  useEffect(() => {
    fetchApi(`adminUserList?page=${page}&limit=10`, {
      method: 'GET'
    }); 
  }, [fetchApi, page]);

  const handlePageChange = (_: any, value: number) => {
    setPage(value);
  };

  const users = data?.data?.users || [];
  const totalPages = data?.data?.totalPages || 1;

  const columns = [
    {
      id: 'profileImage', label: 'Image', render: (user: any) => user.profileImage && user.profileImage.length > 0 && user.profileImage[0].thumbUrl ? (
        <img src={user.profileImage[0].thumbUrl || user.profileImage[0].imageUrl} alt="profile" style={{ width: 32, height: 32, borderRadius: '50%' }} />
      ) : (
        <span>-</span>
      )
    },
    { id: 'name', label: 'Name' },
    { id: 'email', label: 'Email' },
    { id: 'username', label: 'Username' },
    { id: 'countryCode', label: 'Country' },
    { id: 'mobile', label: 'Mobile' },
    { id: 'aadhar', label: 'Aadhar' },
    { id: 'bio', label: 'Bio' },
    { id: 'isVerified', label: 'Verified', render: (user: any) => user.isVerified ? 'Yes' : 'No' },
    { id: 'userType', label: 'User Type' },
    { id: 'referralCode', label: 'Referral Code' },
    { id: 'referredBy', label: 'Referred By' },
    { id: 'createdAt', label: 'Created At', render: (user: any) => user.createdAt ? new Date(user.createdAt).toLocaleString() : '-' },
  ];

  return (
    <Box sx={{ width: '100%', maxWidth: '100vw', maxHeight: '70vh', overflowY: 'auto' }}>
      <Typography variant="h6" fontWeight={700} mb={2} align="center">
        User List
      </Typography>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        {loading ? (
          <Box textAlign="center" my={4}><CircularProgress /></Box>
        ) : error ? (
          <Box textAlign="center" my={4}><Typography color="error">{error}</Typography></Box>
        ) : (
          <CustomTable columns={columns} rows={users} minWidth={1600} />
        )}
      </Box>
      <Box display="flex" justifyContent="center" mt={3}>
        <Pagination count={totalPages} page={page} onChange={handlePageChange} color="primary" />
      </Box>
    </Box>
  );
};

export default UserList;
