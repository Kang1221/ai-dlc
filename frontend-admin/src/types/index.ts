// ===== Enums =====

export enum OrderStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  PREPARING = 'PREPARING',
  COMPLETED = 'COMPLETED',
}

export enum Category {
  BREAD = 'BREAD',
  CAKE = 'CAKE',
  SANDWICH = 'SANDWICH',
  BEVERAGE = 'BEVERAGE',
  DESSERT = 'DESSERT',
}

export const ORDER_STATUS_LABELS: Record<string, Record<OrderStatus, string>> =
  {
    ko: {
      [OrderStatus.PENDING]: '대기중',
      [OrderStatus.ACCEPTED]: '접수',
      [OrderStatus.PREPARING]: '준비중',
      [OrderStatus.COMPLETED]: '완료',
    },
    en: {
      [OrderStatus.PENDING]: 'Pending',
      [OrderStatus.ACCEPTED]: 'Accepted',
      [OrderStatus.PREPARING]: 'Preparing',
      [OrderStatus.COMPLETED]: 'Completed',
    },
  };

export const CATEGORY_LABELS: Record<string, Record<Category, string>> = {
  ko: {
    [Category.BREAD]: '빵',
    [Category.CAKE]: '케이크',
    [Category.SANDWICH]: '샌드위치',
    [Category.BEVERAGE]: '음료',
    [Category.DESSERT]: '디저트',
  },
  en: {
    [Category.BREAD]: 'Bread',
    [Category.CAKE]: 'Cake',
    [Category.SANDWICH]: 'Sandwich',
    [Category.BEVERAGE]: 'Beverage',
    [Category.DESSERT]: 'Dessert',
  },
};

// ===== Domain Entities =====

export interface Store {
  id: number;
  store_identifier: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: number;
  store_id: number;
  username: string;
  login_attempts: number;
  locked_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface Table {
  id: number;
  store_id: number;
  table_number: number;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  store_id: number;
  table_id: number;
  started_at: string;
  ended_at: string | null;
  is_active: boolean;
}

export interface Menu {
  id: number;
  store_id: number;
  name: string;
  price: number;
  description: string | null;
  category: Category;
  image_url: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  store_id: number;
  table_id: number;
  session_id: string;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_id: number;
  menu_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface OrderHistory {
  id: number;
  store_id: number;
  table_id: number;
  session_id: string;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  items: OrderHistoryItem[];
  ordered_at: string;
  completed_at: string;
}

export interface OrderHistoryItem {
  id: number;
  order_history_id: number;
  menu_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

// ===== Table Summary (Dashboard) =====

export interface TableSummary {
  id: number;
  table_number: number;
  total_amount: number;
  recent_orders: Order[];
  has_new_order: boolean;
}

// ===== API Request Types =====

export interface AdminLoginRequest {
  store_identifier: string;
  username: string;
  password: string;
}

export interface MenuCreateRequest {
  name: string;
  price: number;
  description?: string;
  category: Category;
  image_url?: string;
  display_order?: number;
}

export interface MenuUpdateRequest {
  name?: string;
  price?: number;
  description?: string;
  category?: Category;
  image_url?: string;
  display_order?: number;
}

export interface MenuOrderUpdateRequest {
  menu_id: number;
  display_order: number;
}

export interface OrderStatusUpdateRequest {
  status: OrderStatus;
}

// ===== API Response Types =====

export interface AdminLoginResponse {
  token: string;
  store_id: number;
  admin_id: number;
  username: string;
}

export interface ApiErrorResponse {
  detail: string;
  code?: string;
}

export interface ImageUploadResponse {
  image_url: string;
}

// ===== SSE Event Types =====

export type SSEEventType =
  | 'order_created'
  | 'order_status_changed'
  | 'order_deleted';

export interface SSEEvent {
  type: SSEEventType;
  data: SSEOrderCreatedData | SSEOrderStatusChangedData | SSEOrderDeletedData;
}

export interface SSEOrderCreatedData {
  order: Order;
}

export interface SSEOrderStatusChangedData {
  order_id: number;
  table_id: number;
  previous_status: OrderStatus;
  new_status: OrderStatus;
}

export interface SSEOrderDeletedData {
  order_id: number;
  table_id: number;
}

// ===== JWT Token Payload =====

export interface AdminTokenPayload {
  store_id: number;
  admin_id: number;
  username: string;
  role: 'admin';
  exp: number;
  iat: number;
}
