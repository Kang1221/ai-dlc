'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  Order,
  OrderStatus,
  TableSummary,
  SSEEvent,
  SSEOrderCreatedData,
  SSEOrderStatusChangedData,
  SSEOrderDeletedData,
} from '@/types';
import { apiClient } from '@/lib/api-client';
import { useAdminAuth } from './AdminAuthContext';
import { MockSSEGenerator } from '@/lib/mock-sse';

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_INTERVAL_MS = 5000;

interface OrderContextValue {
  orders: Order[];
  tables: TableSummary[];
  isConnected: boolean;
  reconnectCount: number;
  isLoading: boolean;
  updateOrderStatus: (orderId: number, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: number) => Promise<void>;
  refreshOrders: () => Promise<void>;
}

const OrderContext = createContext<OrderContextValue | null>(null);

function buildTableSummaries(orders: Order[], tableList: TableSummary[]): TableSummary[] {
  return tableList.map((table) => {
    const tableOrders = orders.filter((o) => o.table_id === table.id);
    const totalAmount = tableOrders.reduce((sum, o) => sum + o.total_amount, 0);
    return {
      ...table,
      total_amount: totalAmount,
      recent_orders: tableOrders.slice(-3),
      has_new_order: tableOrders.some((o) => o.status === OrderStatus.PENDING),
    };
  });
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, storeId } = useAdminAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<TableSummary[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [reconnectCount, setReconnectCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const eventSourceRef = useRef<EventSource | null>(null);
  const mockSSERef = useRef<MockSSEGenerator | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // SSE 이벤트 처리
  const handleSSEEvent = useCallback((event: SSEEvent) => {
    switch (event.type) {
      case 'order_created': {
        const data = event.data as SSEOrderCreatedData;
        setOrders((prev) => [...prev, data.order]);
        break;
      }
      case 'order_status_changed': {
        const data = event.data as SSEOrderStatusChangedData;
        setOrders((prev) =>
          prev.map((o) =>
            o.id === data.order_id
              ? { ...o, status: data.new_status, updated_at: new Date().toISOString() }
              : o,
          ),
        );
        break;
      }
      case 'order_deleted': {
        const data = event.data as SSEOrderDeletedData;
        setOrders((prev) => prev.filter((o) => o.id !== data.order_id));
        break;
      }
    }
  }, []);

  // 초기 데이터 로드
  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [ordersData, tablesData] = await Promise.all([
        apiClient.get<Order[]>('/api/admin/orders'),
        apiClient.get<TableSummary[]>('/api/admin/tables'),
      ]);
      setOrders(ordersData);
      setTables(tablesData);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 주문 새로고침
  const refreshOrders = useCallback(async () => {
    try {
      const ordersData = await apiClient.get<Order[]>('/api/admin/orders');
      setOrders(ordersData);
    } catch (error) {
      console.error('Failed to refresh orders:', error);
    }
  }, []);

  // SSE 연결 (실제)
  const connectSSE = useCallback(() => {
    const url = apiClient.getSSEUrl();
    if (!url) return;

    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onopen = () => {
      setIsConnected(true);
      setReconnectCount(0);
    };

    es.onmessage = (event) => {
      try {
        const sseEvent: SSEEvent = JSON.parse(event.data);
        handleSSEEvent(sseEvent);
      } catch (error) {
        console.error('Failed to parse SSE event:', error);
      }
    };

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
      setIsConnected(false);

      setReconnectCount((prev) => {
        const next = prev + 1;
        if (next <= MAX_RECONNECT_ATTEMPTS) {
          reconnectTimerRef.current = setTimeout(() => {
            connectSSE();
            refreshOrders();
          }, RECONNECT_INTERVAL_MS);
        }
        return next;
      });
    };
  }, [handleSSEEvent, refreshOrders]);

  // 목업 SSE 연결
  const connectMockSSE = useCallback(() => {
    const generator = new MockSSEGenerator(handleSSEEvent);
    mockSSERef.current = generator;
    generator.start(8000);
    setIsConnected(true);
    setReconnectCount(0);
  }, [handleSSEEvent]);

  // 인증 상태 변경 시 연결 관리
  useEffect(() => {
    if (!isAuthenticated) {
      // 연결 해제
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (mockSSERef.current) {
        mockSSERef.current.stop();
        mockSSERef.current = null;
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      setIsConnected(false);
      setOrders([]);
      setTables([]);
      return;
    }

    // 초기 데이터 로드 + SSE 연결
    loadInitialData().then(() => {
      if (apiClient.isUsingMock()) {
        connectMockSSE();
      } else {
        connectSSE();
      }
    });

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (mockSSERef.current) {
        mockSSERef.current.stop();
        mockSSERef.current = null;
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };
  }, [isAuthenticated, loadInitialData, connectSSE, connectMockSSE]);

  // orders 변경 시 tables 재계산
  useEffect(() => {
    if (tables.length > 0) {
      setTables((prev) => buildTableSummaries(orders, prev));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders]);

  // 주문 상태 변경
  const updateOrderStatus = useCallback(
    async (orderId: number, status: OrderStatus) => {
      await apiClient.put(`/api/admin/orders/${orderId}/status`, { status });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status, updated_at: new Date().toISOString() }
            : o,
        ),
      );
    },
    [],
  );

  // 주문 삭제
  const deleteOrder = useCallback(async (orderId: number) => {
    await apiClient.delete(`/api/admin/orders/${orderId}`);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  return (
    <OrderContext.Provider
      value={{
        orders,
        tables,
        isConnected,
        reconnectCount,
        isLoading,
        updateOrderStatus,
        deleteOrder,
        refreshOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders(): OrderContextValue {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within OrderProvider');
  }
  return context;
}

export default OrderContext;
