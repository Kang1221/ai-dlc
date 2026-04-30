import {
  Order,
  OrderStatus,
  SSEEvent,
  SSEOrderCreatedData,
  SSEOrderStatusChangedData,
  SSEOrderDeletedData,
} from '@/types';
import { getMockOrders, mockMenus, mockTables, MOCK_STORE_ID } from './mock-data';

type SSECallback = (event: SSEEvent) => void;

let orderIdCounter = 100;
let orderNumberCounter = 100;

export class MockSSEGenerator {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private callback: SSECallback;

  constructor(callback: SSECallback) {
    this.callback = callback;
  }

  start(intervalMs: number = 8000): void {
    this.intervalId = setInterval(() => {
      this.generateRandomEvent();
    }, intervalMs);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private generateRandomEvent(): void {
    const orders = getMockOrders();
    const eventRoll = Math.random();

    if (eventRoll < 0.5) {
      // 50%: 새 주문 생성
      this.generateOrderCreated();
    } else if (eventRoll < 0.85 && orders.length > 0) {
      // 35%: 상태 변경
      this.generateOrderStatusChanged(orders);
    } else if (orders.length > 3) {
      // 15%: 주문 삭제 (최소 3개 이상일 때만)
      this.generateOrderDeleted(orders);
    } else {
      // fallback: 새 주문 생성
      this.generateOrderCreated();
    }
  }

  private generateOrderCreated(): void {
    const table = mockTables[Math.floor(Math.random() * mockTables.length)];
    const menu = mockMenus[Math.floor(Math.random() * mockMenus.length)];
    const quantity = Math.floor(Math.random() * 3) + 1;

    const order: Order = {
      id: ++orderIdCounter,
      store_id: MOCK_STORE_ID,
      table_id: table.id,
      session_id: `session-${table.id}`,
      order_number: `ORD-20260430-${String(++orderNumberCounter).padStart(4, '0')}`,
      status: OrderStatus.PENDING,
      total_amount: menu.price * quantity,
      items: [
        {
          id: orderIdCounter * 10,
          order_id: orderIdCounter,
          menu_id: menu.id,
          menu_name: menu.name,
          quantity,
          unit_price: menu.price,
          subtotal: menu.price * quantity,
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const data: SSEOrderCreatedData = { order };
    this.callback({ type: 'order_created', data });
  }

  private generateOrderStatusChanged(orders: Order[]): void {
    const nonCompleted = orders.filter(
      (o) => o.status !== OrderStatus.COMPLETED,
    );
    if (nonCompleted.length === 0) return;

    const order = nonCompleted[Math.floor(Math.random() * nonCompleted.length)];
    const statusFlow: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.ACCEPTED,
      OrderStatus.PREPARING,
      OrderStatus.COMPLETED,
    ];
    const currentIdx = statusFlow.indexOf(order.status);
    if (currentIdx < statusFlow.length - 1) {
      const newStatus = statusFlow[currentIdx + 1];
      const data: SSEOrderStatusChangedData = {
        order_id: order.id,
        table_id: order.table_id,
        previous_status: order.status,
        new_status: newStatus,
      };
      this.callback({ type: 'order_status_changed', data });
    }
  }

  private generateOrderDeleted(orders: Order[]): void {
    const order = orders[Math.floor(Math.random() * orders.length)];
    const data: SSEOrderDeletedData = {
      order_id: order.id,
      table_id: order.table_id,
    };
    this.callback({ type: 'order_deleted', data });
  }
}
