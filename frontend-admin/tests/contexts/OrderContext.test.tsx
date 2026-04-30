import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { OrderProvider, useOrders } from '@/contexts/OrderContext';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { OrderStatus } from '@/types';

// localStorage 모킹
const localStorageMock = (() => {
  let store: Record<string, string> = {
    admin_token: 'mock-jwt-token-test',
    admin_store_id: '1',
    admin_id: '1',
    admin_username: 'admin',
  };
  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn((key: string) => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

function TestConsumer() {
  const { orders, tables, isConnected, isLoading } = useOrders();
  return (
    <div>
      <span data-testid="is-loading">{String(isLoading)}</span>
      <span data-testid="is-connected">{String(isConnected)}</span>
      <span data-testid="order-count">{orders.length}</span>
      <span data-testid="table-count">{tables.length}</span>
      {orders.map((order) => (
        <div key={order.id} data-testid={`order-${order.id}`}>
          {order.order_number} - {order.status}
        </div>
      ))}
    </div>
  );
}

function renderWithProviders() {
  return render(
    <AdminAuthProvider>
      <OrderProvider>
        <TestConsumer />
      </OrderProvider>
    </AdminAuthProvider>,
  );
}

describe('OrderContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('인증된 상태에서 초기 데이터를 로드한다', async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    });

    expect(parseInt(screen.getByTestId('order-count').textContent || '0')).toBeGreaterThan(0);
    expect(parseInt(screen.getByTestId('table-count').textContent || '0')).toBeGreaterThan(0);
  });

  it('목업 모드에서 SSE 연결이 수립된다', async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByTestId('is-connected')).toHaveTextContent('true');
    });
  });

  it('주문 데이터가 올바르게 표시된다', async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    });

    // 목업 데이터에 주문이 존재하는지 확인
    const orderCount = parseInt(screen.getByTestId('order-count').textContent || '0');
    expect(orderCount).toBeGreaterThanOrEqual(1);
  });
});
