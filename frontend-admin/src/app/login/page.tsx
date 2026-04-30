'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { apiClient, getApiErrorMessage } from '@/lib/api-client';
import { AdminLoginRequest, AdminLoginResponse } from '@/types';

export default function LoginPage() {
  const [storeId, setStoreId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAdminAuth();
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!storeId.trim() || !username.trim() || !password.trim()) {
      setError('필수 입력 항목입니다');
      return;
    }

    setIsLoading(true);
    try {
      const body: AdminLoginRequest = {
        store_identifier: storeId.trim(),
        username: username.trim(),
        password: password,
      };
      const response = await apiClient.post<AdminLoginResponse>(
        '/api/admin/auth/login',
        body,
      );
      login(response.token, response.store_id, response.admin_id, response.username);
      router.push('/');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      bgcolor="grey.100"
    >
      <Card sx={{ maxWidth: 400, width: '100%', mx: 2 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography
            variant="h5"
            component="h1"
            textAlign="center"
            gutterBottom
          >
            관리자 로그인
          </Typography>

          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              data-testid="login-error"
            >
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              label="매장 식별자"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              margin="normal"
              required
              autoFocus
              inputProps={{ 'data-testid': 'login-store-id' }}
            />
            <TextField
              fullWidth
              label="사용자명"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              margin="normal"
              required
              inputProps={{ 'data-testid': 'login-username' }}
            />
            <TextField
              fullWidth
              label="비밀번호"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              inputProps={{ 'data-testid': 'login-password' }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              sx={{ mt: 3 }}
              data-testid="login-submit-button"
            >
              {isLoading ? <CircularProgress size={24} /> : '로그인'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
