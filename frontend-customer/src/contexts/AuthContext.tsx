"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import { safeGetItem, safeSetItem, safeRemoveItem, STORAGE_KEYS } from "@/lib/storage-utils";
import type { AuthInfo } from "@/types/models";
import type { SetupRequest, LoginRequest } from "@/types/api";

interface AuthState {
  token: string | null;
  storeId: number | null;
  tableId: number | null;
  tableNumber: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  setup: (data: SetupRequest) => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    storeId: null,
    tableId: null,
    tableNumber: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // 앱 로드 시 세션 복원
  useEffect(() => {
    const restoreSession = async () => {
      const token = safeGetItem<string>(STORAGE_KEYS.AUTH_TOKEN, "");
      const authInfo = safeGetItem<AuthInfo | null>(STORAGE_KEYS.AUTH_INFO, null);

      if (token && authInfo) {
        try {
          // 저장된 정보로 자동 로그인 시도
          const response = await apiClient.loginTable({
            store_identifier: authInfo.storeId,
            table_number: authInfo.tableNumber,
            password: authInfo.password,
          });

          safeSetItem(STORAGE_KEYS.AUTH_TOKEN, response.token);

          setState({
            token: response.token,
            storeId: response.store_id,
            tableId: response.table_id,
            tableNumber: response.table_number,
            isAuthenticated: true,
            isLoading: false,
          });
          return;
        } catch {
          // 자동 로그인 실패 시 저장 정보 삭제
          safeRemoveItem(STORAGE_KEYS.AUTH_TOKEN);
          safeRemoveItem(STORAGE_KEYS.AUTH_INFO);
        }
      }

      setState((prev) => ({ ...prev, isLoading: false }));
    };

    restoreSession();
  }, []);

  const setup = useCallback(async (data: SetupRequest) => {
    const response = await apiClient.setupTable(data);

    const authInfo: AuthInfo = {
      storeId: data.store_identifier,
      tableNumber: data.table_number,
      password: data.password,
    };

    safeSetItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
    safeSetItem(STORAGE_KEYS.AUTH_INFO, authInfo);

    setState({
      token: response.token,
      storeId: response.store_id,
      tableId: response.table_id,
      tableNumber: response.table_number,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await apiClient.loginTable(data);

    const authInfo: AuthInfo = {
      storeId: data.store_identifier,
      tableNumber: data.table_number,
      password: data.password,
    };

    safeSetItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
    safeSetItem(STORAGE_KEYS.AUTH_INFO, authInfo);

    setState({
      token: response.token,
      storeId: response.store_id,
      tableId: response.table_id,
      tableNumber: response.table_number,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(() => {
    safeRemoveItem(STORAGE_KEYS.AUTH_TOKEN);
    safeRemoveItem(STORAGE_KEYS.AUTH_INFO);

    setState({
      token: null,
      storeId: null,
      tableId: null,
      tableNumber: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, setup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
