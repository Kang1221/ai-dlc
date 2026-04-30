import React from 'react';
import { render, screen } from '@testing-library/react';
import AuthGuard from '@/components/AuthGuard';

// next/navigation 모킹
const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

// AdminAuthContext 모킹
const mockUseAdminAuth = jest.fn();
jest.mock('@/contexts/AdminAuthContext', () => ({
  useAdminAuth: () => mockUseAdminAuth(),
}));

describe('AuthGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('로딩 중일 때 로딩 스피너를 표시한다', () => {
    mockUseAdminAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: true,
    });

    render(
      <AuthGuard>
        <div data-testid="protected-content">보호된 콘텐츠</div>
      </AuthGuard>,
    );

    expect(screen.getByTestId('auth-guard-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('인증된 상태에서 children을 렌더링한다', () => {
    mockUseAdminAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    });

    render(
      <AuthGuard>
        <div data-testid="protected-content">보호된 콘텐츠</div>
      </AuthGuard>,
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('미인증 상태에서 /login으로 리다이렉트한다', () => {
    mockUseAdminAuth.mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    });

    render(
      <AuthGuard>
        <div data-testid="protected-content">보호된 콘텐츠</div>
      </AuthGuard>,
    );

    expect(mockReplace).toHaveBeenCalledWith('/login');
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });
});
