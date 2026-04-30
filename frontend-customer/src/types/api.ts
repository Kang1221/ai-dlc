import { Menu, Order } from "./models";

/** 테이블 초기 설정 요청 */
export interface SetupRequest {
  store_identifier: string;
  table_number: number;
  password: string;
}

/** 테이블 로그인 요청 */
export interface LoginRequest {
  store_identifier: string;
  table_number: number;
  password: string;
}

/** 인증 응답 */
export interface AuthResponse {
  token: string;
  store_id: number;
  table_id: number;
  table_number: number;
}

/** 메뉴 목록 응답 */
export interface MenuListResponse {
  menus: Menu[];
}

/** 주문 생성 요청 항목 */
export interface OrderItemRequest {
  menu_id: number;
  quantity: number;
}

/** 주문 생성 요청 */
export interface OrderCreateRequest {
  items: OrderItemRequest[];
}

/** 주문 생성 응답 */
export interface OrderCreateResponse {
  order_number: string;
  total_amount: number;
  order: Order;
}

/** 주문 목록 응답 */
export interface OrderListResponse {
  orders: Order[];
}

/** API 에러 응답 */
export interface ApiErrorResponse {
  detail: string;
  status_code?: number;
}
