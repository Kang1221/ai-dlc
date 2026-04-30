'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { AdminTokenPayload } from '@/types';

interface AdminAuthState {
  token: string | null;
  storeId: number | null;
  adminId: number | null;
  username: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AdminAuthContextValue extends AdminAuthState {
  login: (token: string, storeId: number, adminId: number, username: string) => void;
  logout: () => void;
  getToken: () => string | null;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

function decodeJwtPayload(token: string): AdminTokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return payload as AdminTokenPayload;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  // 목업 토큰은 만료되지 않음
  if (token.startsWith('mock-jwt-token-')) return false;

  const payload = decodeJwtPayload(token);
  if (!payload || !payload.exp) return true;
  return Date.now() >= payload.exp * 1000;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminAuthState>({
    token: null,
    storeId: null,
    adminId: null,
    username: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // 초기화: localStorage에서 토큰 복원
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const storeId = localStorage.getItem('admin_store_id');
    const adminId = localStorage.getItem('admin_id');
    const username = localStorage.getItem('admin_username');

    if (token && !isTokenExpired(token)) {
      setState({
        token,
        storeId: storeId ? parseInt(storeId) : null,
        adminId: adminId ? parseInt(adminId) : null,
        username,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      // 만료된 토큰 정리
      if (token) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_store_id');
        localStorage.removeItem('admin_id');
        localStorage.removeItem('admin_username');
      }
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = useCallback(
    (token: string, storeId: number, adminId: number, username: string) => {
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_store_id', String(storeId));
      localStorage.setItem('admin_id', String(adminId));
      localStorage.setItem('admin_username', username);

      setState({
        token,
        storeId,
        adminId,
        username,
        isAuthenticated: true,
        isLoading: false,
      });
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_store_id');
    localStorage.removeItem('admin_id');
    localStorage.removeItem('admin_username');

    setState({
      token: null,
      storeId: null,
      adminId: null,
      username: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const getToken = useCallback(() => {
    return state.token;
  }, [state.token]);

  return (
    <AdminAuthContext.Provider
      value={{ ...state, login, logout, getToken }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
}

export default AdminAuthContext;
