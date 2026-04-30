import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/login/page';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockLogin = jest.fn();
jest.mock('@/contexts/AdminAuthContext', () => ({
  useAdminAuth: () => ({
    login: mockLogin,
    isAuthenticated: false,
    isLoading: false,
  }),
}));

jest.mock('@/lib/api-client', () => ({
  apiClient: {
    post: jest.fn(),
  },
  getApiErrorMessage: (err: Error) => err.message || '알 수 없는 오류',
}));

import { apiClient } from '@/lib/api-client';

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('로그인 폼이 렌더링된다', () => {
    render(<LoginPage />);
    expect(screen.getByText('관리자 로그인')).toBeInTheDocument();
    expect(screen.getByTestId('login-store-id')).toBeInTheDocument();
    expect(screen.getByTestId('login-username')).toBeInTheDocument();
    expect(screen.getByTestId('login-password')).toBeInTheDocument();
    expect(screen.getByTestId('login-submit-button')).toBeInTheDocument();
  });

  it('빈 필드로 제출 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByTestId('login-submit-button'));

    expect(screen.getByTestId('login-error')).toHaveTextContent('필수 입력 항목입니다');
  });

  it('로그인 성공 시 대시보드로 이동한다', async () => {
    const user = userEvent.setup();
    (apiClient.post as jest.Mock).mockResolvedValue({
      token: 'test-token',
      store_id: 1,
      admin_id: 1,
      username: 'admin',
    });

    render(<LoginPage />);

    await user.type(screen.getByTestId('login-store-id'), 'happy-bakery');
    await user.type(screen.getByTestId('login-username'), 'admin');
    await user.type(screen.getByTestId('login-password'), 'admin1234');
    await user.click(screen.getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('test-token', 1, 1, 'admin');
      expect(mockPush).toHaveBeenCalledWith('/');
    });
  });

  it('로그인 실패 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup();
    (apiClient.post as jest.Mock).mockRejectedValue(new Error('로그인에 실패했습니다'));

    render(<LoginPage />);

    await user.type(screen.getByTestId('login-store-id'), 'wrong');
    await user.type(screen.getByTestId('login-username'), 'wrong');
    await user.type(screen.getByTestId('login-password'), 'wrong');
    await user.click(screen.getByTestId('login-submit-button'));

    await waitFor(() => {
      expect(screen.getByTestId('login-error')).toBeInTheDocument();
    });
  });
});
