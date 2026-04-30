import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdminAuthProvider, useAdminAuth } from '@/contexts/AdminAuthContext';

// localStorage 모킹
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn((key: string) => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

function TestConsumer() {
  const auth = useAdminAuth();
  return (
    <div>
      <span data-testid="is-authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="username">{auth.username || 'none'}</span>
      <span data-testid="is-loading">{String(auth.isLoading)}</span>
      <button
        data-testid="login-button"
        onClick={() => auth.login('mock-jwt-token-123', 1, 1, 'admin')}
      >
        Login
      </button>
      <button data-testid="logout-button" onClick={auth.logout}>
        Logout
      </button>
      <button data-testid="get-token-button" onClick={() => {
        const token = auth.getToken();
        document.getElementById('token-display')!.textContent = token || 'null';
      }}>
        Get Token
      </button>
      <span id="token-display" data-testid="token-display"></span>
    </div>
  );
}

describe('AdminAuthContext', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  it('초기 상태는 미인증이다', async () => {
    render(
      <AdminAuthProvider>
        <TestConsumer />
      </AdminAuthProvider>,
    );

    expect(await screen.findByTestId('is-authenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('username')).toHaveTextContent('none');
  });

  it('login 호출 시 인증 상태가 변경된다', async () => {
    const user = userEvent.setup();
    render(
      <AdminAuthProvider>
        <TestConsumer />
      </AdminAuthProvider>,
    );

    await screen.findByTestId('is-authenticated');
    await user.click(screen.getByTestId('login-button'));

    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('username')).toHaveTextContent('admin');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('admin_token', 'mock-jwt-token-123');
  });

  it('logout 호출 시 인증 상태가 초기화된다', async () => {
    const user = userEvent.setup();
    render(
      <AdminAuthProvider>
        <TestConsumer />
      </AdminAuthProvider>,
    );

    await screen.findByTestId('is-authenticated');
    await user.click(screen.getByTestId('login-button'));
    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('true');

    await user.click(screen.getByTestId('logout-button'));
    expect(screen.getByTestId('is-authenticated')).toHaveTextContent('false');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('admin_token');
  });

  it('localStorage에 유효한 토큰이 있으면 자동 복원된다', async () => {
    localStorageMock.getItem.mockImplementation((key: string) => {
      const data: Record<string, string> = {
        admin_token: 'mock-jwt-token-saved',
        admin_store_id: '1',
        admin_id: '1',
        admin_username: 'admin',
      };
      return data[key] || null;
    });

    render(
      <AdminAuthProvider>
        <TestConsumer />
      </AdminAuthProvider>,
    );

    expect(await screen.findByTestId('is-authenticated')).toHaveTextContent('true');
    expect(screen.getByTestId('username')).toHaveTextContent('admin');
  });

  it('getToken은 현재 토큰을 반환한다', async () => {
    const user = userEvent.setup();
    render(
      <AdminAuthProvider>
        <TestConsumer />
      </AdminAuthProvider>,
    );

    await screen.findByTestId('is-authenticated');
    await user.click(screen.getByTestId('login-button'));
    await user.click(screen.getByTestId('get-token-button'));

    expect(screen.getByTestId('token-display')).toHaveTextContent('mock-jwt-token-123');
  });
});
