import { Category, OrderStatus } from "./enums";

/** 메뉴 */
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

/** 주문 항목 */
export interface OrderItem {
  id: number;
  order_id: number;
  menu_id: number;
  menu_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

/** 주문 */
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

/** 장바구니 아이템 */
export interface CartItem {
  menuId: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string | null;
}

/** 테이블 세션 */
export interface Session {
  id: string;
  store_id: number;
  table_id: number;
  started_at: string;
  ended_at: string | null;
  is_active: boolean;
}

/** 인증 정보 (localStorage 저장용) */
export interface AuthInfo {
  storeId: string;
  tableNumber: number;
  password: string;
}
