import {
  Order,
  OrderStatus,
  Category,
  Menu,
  Table,
  OrderHistory,
  AdminLoginResponse,
  ImageUploadResponse,
  TableSummary,
} from '@/types';

// ===== Mock Store =====
const MOCK_STORE_ID = 1;
const MOCK_STORE_IDENTIFIER = 'happy-bakery';

// ===== Mock Admin =====
const MOCK_ADMIN = {
  id: 1,
  store_id: MOCK_STORE_ID,
  username: 'admin',
  password: 'admin1234',
};

// ===== Mock Tables =====
const mockTables: Table[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  store_id: MOCK_STORE_ID,
  table_number: i + 1,
  created_at: '2026-04-30T00:00:00Z',
  updated_at: '2026-04-30T00:00:00Z',
}));

// ===== Mock Menus =====
const mockMenus: Menu[] = [
  { id: 1, store_id: MOCK_STORE_ID, name: '크루아상', price: 4500, description: '바삭한 프랑스식 크루아상', category: Category.BREAD, image_url: null, display_order: 1, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 2, store_id: MOCK_STORE_ID, name: '소금빵', price: 3500, description: '짭짤한 버터 소금빵', category: Category.BREAD, image_url: null, display_order: 2, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 3, store_id: MOCK_STORE_ID, name: '식빵', price: 5000, description: '부드러운 우유 식빵', category: Category.BREAD, image_url: null, display_order: 3, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 4, store_id: MOCK_STORE_ID, name: '딸기 케이크', price: 7500, description: '신선한 딸기 생크림 케이크', category: Category.CAKE, image_url: null, display_order: 1, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 5, store_id: MOCK_STORE_ID, name: '초코 케이크', price: 7000, description: '진한 초콜릿 케이크', category: Category.CAKE, image_url: null, display_order: 2, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 6, store_id: MOCK_STORE_ID, name: 'BLT 샌드위치', price: 6500, description: '베이컨, 양상추, 토마토 샌드위치', category: Category.SANDWICH, image_url: null, display_order: 1, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 7, store_id: MOCK_STORE_ID, name: '아메리카노', price: 4000, description: '깊은 풍미의 아메리카노', category: Category.BEVERAGE, image_url: null, display_order: 1, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 8, store_id: MOCK_STORE_ID, name: '카페라떼', price: 4500, description: '부드러운 카페라떼', category: Category.BEVERAGE, image_url: null, display_order: 2, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
  { id: 9, store_id: MOCK_STORE_ID, name: '마카롱 세트', price: 8000, description: '5가지 맛 마카롱 세트', category: Category.DESSERT, image_url: null, display_order: 1, created_at: '2026-04-30T00:00:00Z', updated_at: '2026-04-30T00:00:00Z' },
];

// ===== Mock Orders =====
let mockOrders: Order[] = [
  {
    id: 1, store_id: MOCK_STORE_ID, table_id: 1, session_id: 'session-1',
    order_number: 'ORD-20260430-0001', status: OrderStatus.PENDING, total_amount: 13000,
    items: [
      { id: 1, order_id: 1, menu_id: 1, menu_name: '크루아상', quantity: 2, unit_price: 4500, subtotal: 9000 },
      { id: 2, order_id: 1, menu_id: 7, menu_name: '아메리카노', quantity: 1, unit_price: 4000, subtotal: 4000 },
    ],
    created_at: '2026-04-30T09:30:00Z', updated_at: '2026-04-30T09:30:00Z',
  },
  {
    id: 2, store_id: MOCK_STORE_ID, table_id: 2, session_id: 'session-2',
    order_number: 'ORD-20260430-0002', status: OrderStatus.ACCEPTED, total_amount: 7500,
    items: [
      { id: 3, order_id: 2, menu_id: 4, menu_name: '딸기 케이크', quantity: 1, unit_price: 7500, subtotal: 7500 },
    ],
    created_at: '2026-04-30T09:35:00Z', updated_at: '2026-04-30T09:36:00Z',
  },
  {
    id: 3, store_id: MOCK_STORE_ID, table_id: 3, session_id: 'session-3',
    order_number: 'ORD-20260430-0003', status: OrderStatus.PREPARING, total_amount: 15000,
    items: [
      { id: 4, order_id: 3, menu_id: 6, menu_name: 'BLT 샌드위치', quantity: 1, unit_price: 6500, subtotal: 6500 },
      { id: 5, order_id: 3, menu_id: 8, menu_name: '카페라떼', quantity: 1, unit_price: 4500, subtotal: 4500 },
      { id: 6, order_id: 3, menu_id: 7, menu_name: '아메리카노', quantity: 1, unit_price: 4000, subtotal: 4000 },
    ],
    created_at: '2026-04-30T09:40:00Z', updated_at: '2026-04-30T09:42:00Z',
  },
  {
    id: 4, store_id: MOCK_STORE_ID, table_id: 1, session_id: 'session-1',
    order_number: 'ORD-20260430-0004', status: OrderStatus.COMPLETED, total_amount: 8000,
    items: [
      { id: 7, order_id: 4, menu_id: 9, menu_name: '마카롱 세트', quantity: 1, unit_price: 8000, subtotal: 8000 },
    ],
    created_at: '2026-04-30T09:45:00Z', updated_at: '2026-04-30T09:50:00Z',
  },
];

let nextOrderId = 5;
let nextMenuId = 10;

// ===== Mock Order History =====
const mockOrderHistory: OrderHistory[] = [
  {
    id: 1, store_id: MOCK_STORE_ID, table_id: 1, session_id: 'old-session-1',
    order_number: 'ORD-20260429-0001', status: OrderStatus.COMPLETED, total_amount: 12000,
    items: [
      { id: 1, order_history_id: 1, menu_name: '크루아상', quantity: 2, unit_price: 4500, subtotal: 9000 },
      { id: 2, order_history_id: 1, menu_name: '소금빵', quantity: 1, unit_price: 3000, subtotal: 3000 },
    ],
    ordered_at: '2026-04-29T10:00:00Z', completed_at: '2026-04-29T11:30:00Z',
  },
];

// ===== Helper Functions =====

function buildTableSummaries(): TableSummary[] {
  return mockTables.map((table) => {
    const tableOrders = mockOrders.filter((o) => o.table_id === table.id);
    const totalAmount = tableOrders.reduce((sum, o) => sum + o.total_amount, 0);
    return {
      id: table.id,
      table_number: table.table_number,
      total_amount: totalAmount,
      recent_orders: tableOrders.slice(-3),
      has_new_order: tableOrders.some((o) => o.status === OrderStatus.PENDING),
    };
  });
}

// ===== Mock API Handler =====

export async function getMockResponse<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  // 네트워크 지연 시뮬레이션
  await new Promise((resolve) => setTimeout(resolve, 200));

  // Admin Auth
  if (method === 'POST' && path === '/api/admin/auth/login') {
    const req = body as { store_identifier: string; username: string; password: string };
    if (
      req.store_identifier === MOCK_STORE_IDENTIFIER &&
      req.username === MOCK_ADMIN.username &&
      req.password === MOCK_ADMIN.password
    ) {
      const response: AdminLoginResponse = {
        token: 'mock-jwt-token-' + Date.now(),
        store_id: MOCK_STORE_ID,
        admin_id: MOCK_ADMIN.id,
        username: MOCK_ADMIN.username,
      };
      return response as T;
    }
    throw new Error('로그인에 실패했습니다');
  }

  // Orders - Get All
  if (method === 'GET' && path === '/api/admin/orders') {
    return mockOrders as T;
  }

  // Orders - Get by table
  if (method === 'GET' && path.match(/\/api\/admin\/orders\?table_id=\d+/)) {
    const tableId = parseInt(path.split('table_id=')[1]);
    return mockOrders.filter((o) => o.table_id === tableId) as T;
  }

  // Orders - Update status
  if (method === 'PUT' && path.match(/\/api\/admin\/orders\/\d+\/status/)) {
    const orderId = parseInt(path.split('/')[4]);
    const req = body as { status: string };
    const order = mockOrders.find((o) => o.id === orderId);
    if (order) {
      order.status = req.status as OrderStatus;
      order.updated_at = new Date().toISOString();
    }
    return order as T;
  }

  // Orders - Delete
  if (method === 'DELETE' && path.match(/\/api\/admin\/orders\/\d+/)) {
    const orderId = parseInt(path.split('/')[4]);
    mockOrders = mockOrders.filter((o) => o.id !== orderId);
    return undefined as T;
  }

  // Tables - Get All
  if (method === 'GET' && path === '/api/admin/tables') {
    return buildTableSummaries() as T;
  }

  // Tables - End Session
  if (method === 'POST' && path.match(/\/api\/admin\/tables\/\d+\/complete/)) {
    const tableId = parseInt(path.split('/')[4]);
    mockOrders = mockOrders.filter((o) => o.table_id !== tableId);
    return undefined as T;
  }

  // Tables - History
  if (method === 'GET' && path.match(/\/api\/admin\/tables\/\d+\/history/)) {
    return mockOrderHistory as T;
  }

  // Menus - Get All
  if (method === 'GET' && path.startsWith('/api/admin/menus')) {
    return mockMenus as T;
  }

  // Menus - Create
  if (method === 'POST' && path === '/api/admin/menus') {
    const req = body as Partial<Menu>;
    const newMenu: Menu = {
      id: nextMenuId++,
      store_id: MOCK_STORE_ID,
      name: req.name || '',
      price: req.price || 0,
      description: req.description || null,
      category: req.category || Category.BREAD,
      image_url: req.image_url || null,
      display_order: req.display_order || mockMenus.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockMenus.push(newMenu);
    return newMenu as T;
  }

  // Menus - Update
  if (method === 'PUT' && path.match(/\/api\/admin\/menus\/\d+/)) {
    const menuId = parseInt(path.split('/')[4]);
    const req = body as Partial<Menu>;
    const menu = mockMenus.find((m) => m.id === menuId);
    if (menu) {
      Object.assign(menu, req, { updated_at: new Date().toISOString() });
    }
    return menu as T;
  }

  // Menus - Delete
  if (method === 'DELETE' && path.match(/\/api\/admin\/menus\/\d+/)) {
    const menuId = parseInt(path.split('/')[4]);
    const idx = mockMenus.findIndex((m) => m.id === menuId);
    if (idx !== -1) mockMenus.splice(idx, 1);
    return undefined as T;
  }

  // Image Upload
  if (method === 'POST' && path === '/api/admin/menus/upload-image') {
    const response: ImageUploadResponse = {
      image_url: `/uploads/mock-image-${Date.now()}.jpg`,
    };
    return response as T;
  }

  throw new Error('notFound');
}

// ===== Export for SSE mock =====
export function getMockOrders(): Order[] {
  return [...mockOrders];
}

export function addMockOrder(order: Order): void {
  mockOrders.push(order);
}

export { MOCK_STORE_ID, nextOrderId, mockMenus, mockTables };
