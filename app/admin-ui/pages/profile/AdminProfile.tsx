"use client";
import React, { useEffect, useState } from 'react';
import { useApiStore } from '../../../store/useApiStore';
import { Box, Typography, TextField, CircularProgress, Alert } from '@mui/material';
import Button from '../../components/common/Button';

export default function AdminProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    // Load profile from localStorage only
    const storedProfile = localStorage.getItem('adminProfile');
    if (storedProfile) {
      try {
        const admin = JSON.parse(storedProfile);
        setProfile(admin);
        setName(admin.name || '');
        setCountryCode(admin.countryCode || '');
        setMobile(admin.mobile || '');
        setEmail(admin.email || '');
      } catch {
        setError('Failed to parse profile');
      }
    }
  }, []);

  const { loading: apiLoading, error: apiError, data: apiData, fetchApi } = useApiStore();

  const handleUpdate = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    const token = localStorage.getItem('adminAccessToken');
    let body: any = {
      adminId: profile?._id,
      name,
      email,
      countryCode,
      mobile
    };
    await fetchApi('adminUpdateProfile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    // Zustand will update apiData and apiError
    setLoading(false);
  };


  useEffect(() => {
    if (apiData?.data?.status && apiData?.data?.admin) {
      setSuccess('Profile updated');
      setProfile(apiData.data.admin);
      setName(apiData.data.admin.name || '');
      setCountryCode(apiData.data.admin.countryCode || '');
      setMobile(apiData.data.admin.mobile || '');
      setEmail(apiData.data.admin.email || '');
      setEdit(false);
      localStorage.setItem('adminProfile', JSON.stringify(apiData.data.admin));
    } else if (apiError) {
      setError(apiError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiData, apiError]);

  if (loading || apiLoading) return <Box textAlign="center" mt={4}><CircularProgress /></Box>;
  if (error || apiError) return <Alert severity="error" sx={{ mt: 2 }}>{error || apiError}</Alert>;
  if (!profile) return null;

  return (
    <Box sx={{ p: 3, bgcolor: 'white', borderRadius: 2, boxShadow: 1, mt: 4 }}>
      <Typography variant="h6" mb={2} fontWeight={600} align="center">
        Admin Profile
      </Typography>
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <TextField
        label="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        fullWidth
        margin="normal"
        disabled={!edit}
      />
      <TextField
        label="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        fullWidth
        margin="normal"
        disabled={!edit}
      />
      <TextField
        label="Mobile"
        value={mobile}
        onChange={e => setMobile(e.target.value)}
        fullWidth
        margin="normal"
        disabled={!edit}
      />
      <TextField
        label="Country Code"
        value={countryCode}
        onChange={e => setCountryCode(e.target.value)}
        fullWidth
        margin="normal"
        disabled={!edit}
      />
      <TextField
        label="Role"
        value={profile.role}
        fullWidth
        margin="normal"
        disabled
      />
      <Box mt={2} display="flex" gap={2}>
        {!edit ? (
          <Button variant="contained" color="primary" size="small" sx={{ px: 3, minWidth: 80 }} onClick={() => setEdit(true)}>
            Edit
          </Button>
        ) : (
          <>
            <Button variant="contained" color="primary" fullWidth onClick={handleUpdate} disabled={loading}>
              {loading ? <CircularProgress size={18} /> : 'Save'}
            </Button>
            <Button variant="outlined" color="secondary" fullWidth onClick={() => { setEdit(false); setName(profile.name); }}>
              Cancel
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
}
