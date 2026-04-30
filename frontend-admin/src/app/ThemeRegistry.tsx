'use client';

import React, { ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '@/lib/theme';
import ErrorBoundary from '@/components/ErrorBoundary';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { OrderProvider } from '@/contexts/OrderContext';
import AuthGuard from '@/components/AuthGuard';
import AppNavigation from '@/components/AppNavigation';
import { usePathname } from 'next/navigation';

function AppContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <AuthGuard>
      <OrderProvider>
        <AppNavigation>{children}</AppNavigation>
      </OrderProvider>
    </AuthGuard>
  );
}

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <AdminAuthProvider>
          <AppContent>{children}</AppContent>
        </AdminAuthProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
