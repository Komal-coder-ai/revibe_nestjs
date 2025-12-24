"use client";
import React, { useState, useEffect } from 'react';
import { useApiStore } from '../../../store/useApiStore';
import { Box, TextField, Typography, CircularProgress, Alert } from '@mui/material';
import Button from '../../components/common/Button';

export default function AdminLogin() {
  const [countryCode, setCountryCode] = useState('+91');
  const [mobile, setMobile] = useState('');
  const [role, setRole] = useState('admin');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  const { loading: apiLoading, error: apiError, data: apiData, fetchApi } = useApiStore();

  // Step 1: Request OTP
  const handleRequestOtp = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    await fetchApi('adminLogin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ countryCode, mobile, role }),
    });
    setLoading(false);
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    await fetchApi('adminVerify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ countryCode, mobile, otp, role }),
    });
    setLoading(false);
  };

  // Handle Zustand API responses
  useEffect(() => {
    if (apiData?.data?.status) {
      if (!otpSent) {
        setOtpSent(true);
        setSuccess('OTP sent successfully.');
        if (apiData?.data?.otp) setDemoOtp(apiData.data.otp);
      } else if (apiData?.data?.accessToken) {
        setSuccess('Login successful!');
        localStorage.setItem('adminAccessToken', apiData.data.accessToken);
        localStorage.setItem('adminRefreshToken', apiData.data.refreshToken);
        if (apiData?.data?.adminId) {
          localStorage.setItem('adminId', apiData.data.adminId);
        }
        // Fetch profile once after login and store in localStorage
        (async () => {
          try {
            const profileRes = await fetch(`/api/admin/getProfile?adminId=${apiData.data.adminId}`, {
              headers: { Authorization: `Bearer ${apiData.data.accessToken}` },
            });
            const profileData = await profileRes.json();
            if (profileData?.data?.status && profileData?.data?.admin) {
              localStorage.setItem('adminProfile', JSON.stringify(profileData.data.admin));
            }
          } catch {}
          window.location.reload();
        })();
      }
    } else if (apiError) {
      setError(apiError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiData, apiError]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'linear-gradient(135deg, #e3f0ff 0%, #f9f9f9 100%)',
      }}
    >
      <Box
        sx={{
          width: { xs: '90%', sm: '70%', md: '50%' },
          maxWidth: 420,
          p: 4,
          bgcolor: 'white',
          borderRadius: 3,
          boxShadow: 4,
        }}
      >
      <Typography variant="h5" mb={2} fontWeight={600} align="center">
        Admin Login
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
      <TextField
        label="Country Code"
        value={countryCode}
        onChange={e => setCountryCode(e.target.value)}
        fullWidth
        margin="normal"
        disabled={otpSent || loading}
      />
      <TextField
        label="Mobile Number"
        value={mobile}
        onChange={e => setMobile(e.target.value)}
        fullWidth
        margin="normal"
        disabled={otpSent || loading}
      />
      <TextField
        label="Role"
        value={role}
        onChange={e => setRole(e.target.value)}
        fullWidth
        margin="normal"
        disabled={otpSent || loading}
        helperText="Default: admin"
      />
      {otpSent && (
        <>
          <Typography variant="subtitle1" align="center" sx={{ mt: 2, mb: 1, color: 'green', fontWeight: 600 }}>
            Enter the OTP sent to your mobile number
          </Typography>
          {demoOtp && (
            <Typography variant="body2" align="center" sx={{ color: 'orange', mb: 1, fontWeight: 700, fontSize: 20 }}>
              {demoOtp}
            </Typography>
          )}
          <TextField
            label="OTP"
            value={otp}
            onChange={e => setOtp(e.target.value)}
            fullWidth
            margin="normal"
            disabled={loading}
            autoFocus
          />
        </>
      )}
      <Box mt={2}>
        {!otpSent ? (
          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={handleRequestOtp}
            disabled={loading || !mobile}
            startIcon={loading && <CircularProgress size={18} />}
          >
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </Button>
        ) : (
          <Button
            variant="contained"
            color="primary"
            fullWidth
            onClick={handleVerifyOtp}
            disabled={loading || !otp}
            startIcon={loading && <CircularProgress size={18} />}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </Button>
        )}
      </Box>
      </Box>
    </Box>
  );
}
