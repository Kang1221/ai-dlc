import { Category } from "@/types/enums";
import type { Menu, Order } from "@/types/models";
import type {
  AuthResponse,
  OrderCreateResponse,
  MenuListResponse,
  OrderListResponse,
} from "@/types/api";

/** 목업 메뉴 데이터 */
const mockMenus: Menu[] = [
  // 빵
  {
    id: 1, store_id: 1, name: "크루아상", price: 4500,
    description: "버터 풍미 가득한 바삭한 크루아상", category: Category.BREAD,
    image_url: null, display_order: 1, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 2, store_id: 1, name: "소금빵", price: 3500,
    description: "겉은 바삭, 속은 촉촉한 소금빵", category: Category.BREAD,
    image_url: null, display_order: 2, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 3, store_id: 1, name: "바게트", price: 5000,
    description: "전통 프랑스식 바게트", category: Category.BREAD,
    image_url: null, display_order: 3, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 4, store_id: 1, name: "카레빵", price: 3800,
    description: "매콤한 카레가 가득한 튀김빵", category: Category.BREAD,
    image_url: null, display_order: 4, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  // 케이크
  {
    id: 5, store_id: 1, name: "딸기 쇼트케이크", price: 7500,
    description: "신선한 딸기와 생크림의 조화", category: Category.CAKE,
    image_url: null, display_order: 1, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 6, store_id: 1, name: "티라미수", price: 6800,
    description: "에스프레소 풍미의 이탈리안 디저트", category: Category.CAKE,
    image_url: null, display_order: 2, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 7, store_id: 1, name: "치즈케이크", price: 6500,
    description: "부드럽고 진한 뉴욕 스타일 치즈케이크", category: Category.CAKE,
    image_url: null, display_order: 3, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  // 샌드위치
  {
    id: 8, store_id: 1, name: "에그 샌드위치", price: 5500,
    description: "부드러운 계란 샐러드 샌드위치", category: Category.SANDWICH,
    image_url: null, display_order: 1, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 9, store_id: 1, name: "BLT 샌드위치", price: 6500,
    description: "베이컨, 양상추, 토마토의 클래식 조합", category: Category.SANDWICH,
    image_url: null, display_order: 2, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 10, store_id: 1, name: "크로크무슈", price: 7000,
    description: "햄과 치즈의 프랑스식 핫 샌드위치", category: Category.SANDWICH,
    image_url: null, display_order: 3, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  // 음료
  {
    id: 11, store_id: 1, name: "아메리카노", price: 4500,
    description: "깊고 진한 에스프레소 아메리카노", category: Category.BEVERAGE,
    image_url: null, display_order: 1, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 12, store_id: 1, name: "카페라떼", price: 5000,
    description: "부드러운 우유와 에스프레소의 조화", category: Category.BEVERAGE,
    image_url: null, display_order: 2, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 13, store_id: 1, name: "얼그레이", price: 4000,
    description: "향긋한 베르가못 향의 홍차", category: Category.BEVERAGE,
    image_url: null, display_order: 3, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 14, store_id: 1, name: "오렌지주스", price: 4500,
    description: "100% 착즙 오렌지주스", category: Category.BEVERAGE,
    image_url: null, display_order: 4, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  // 디저트
  {
    id: 15, store_id: 1, name: "마카롱 세트", price: 8000,
    description: "5가지 맛 마카롱 세트", category: Category.DESSERT,
    image_url: null, display_order: 1, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 16, store_id: 1, name: "초코칩 쿠키", price: 3000,
    description: "진한 초콜릿 칩이 가득한 쿠키", category: Category.DESSERT,
    image_url: null, display_order: 2, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
  {
    id: 17, store_id: 1, name: "크림브륄레", price: 6000,
    description: "바닐라 커스터드와 캐러멜의 조화", category: Category.DESSERT,
    image_url: null, display_order: 3, created_at: "2026-04-30T00:00:00Z", updated_at: "2026-04-30T00:00:00Z",
  },
];

/** 목업 주문 데이터 */
const mockOrders: Order[] = [
  {
    id: 1, store_id: 1, table_id: 1, session_id: "mock-session-001",
    order_number: "ORD-20260430-0001", status: "COMPLETED", total_amount: 10000,
    items: [
      { id: 1, order_id: 1, menu_id: 1, menu_name: "크루아상", quantity: 1, unit_price: 4500, subtotal: 4500 },
      { id: 2, order_id: 1, menu_id: 11, menu_name: "아메리카노", quantity: 1, unit_price: 4500, subtotal: 4500 },
      { id: 3, order_id: 1, menu_id: 16, menu_name: "초코칩 쿠키", quantity: 1, unit_price: 3000, subtotal: 3000 },
    ],
    created_at: "2026-04-30T09:00:00Z", updated_at: "2026-04-30T09:15:00Z",
  },
  {
    id: 2, store_id: 1, table_id: 1, session_id: "mock-session-001",
    order_number: "ORD-20260430-0002", status: "PREPARING", total_amount: 12000,
    items: [
      { id: 4, order_id: 2, menu_id: 5, menu_name: "딸기 쇼트케이크", quantity: 1, unit_price: 7500, subtotal: 7500 },
      { id: 5, order_id: 2, menu_id: 12, menu_name: "카페라떼", quantity: 1, unit_price: 5000, subtotal: 5000 },
    ],
    created_at: "2026-04-30T09:30:00Z", updated_at: "2026-04-30T09:32:00Z",
  },
];

let orderCounter = 3;

/** 인위적 지연 (실제 API 시뮬레이션) */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 목업 데이터 핸들러
 * API 클라이언트에서 환경변수 미설정 시 호출됩니다.
 */
export async function mockDataHandler(
  method: string,
  path: string,
  body?: unknown
): Promise<unknown> {
  await delay(100 + Math.random() * 200);

  // 인증
  if (path === "/api/customer/auth/setup" && method === "POST") {
    const response: AuthResponse = {
      token: "mock-jwt-token-" + Date.now(),
      store_id: 1,
      table_id: 1,
      table_number: 1,
    };
    return response;
  }

  if (path === "/api/customer/auth/login" && method === "POST") {
    const response: AuthResponse = {
      token: "mock-jwt-token-" + Date.now(),
      store_id: 1,
      table_id: 1,
      table_number: 1,
    };
    return response;
  }

  // 메뉴 조회
  if (path.startsWith("/api/customer/menus") && method === "GET") {
    const url = new URL(path, "http://localhost");
    const category = url.searchParams.get("category");
    const filtered = category
      ? mockMenus.filter((m) => m.category === category)
      : mockMenus;
    const response: MenuListResponse = { menus: filtered };
    return response;
  }

  // 주문 생성
  if (path === "/api/customer/orders" && method === "POST") {
    const reqBody = body as { items: Array<{ menu_id: number; quantity: number }> };
    const items = reqBody.items.map((item, idx) => {
      const menu = mockMenus.find((m) => m.id === item.menu_id);
      return {
        id: orderCounter * 10 + idx,
        order_id: orderCounter,
        menu_id: item.menu_id,
        menu_name: menu?.name ?? "알 수 없는 메뉴",
        quantity: item.quantity,
        unit_price: menu?.price ?? 0,
        subtotal: (menu?.price ?? 0) * item.quantity,
      };
    });
    const totalAmount = items.reduce((sum, i) => sum + i.subtotal, 0);
    const now = new Date().toISOString();
    const orderNumber = `ORD-${now.slice(0, 10).replace(/-/g, "")}-${String(orderCounter).padStart(4, "0")}`;

    const newOrder: Order = {
      id: orderCounter,
      store_id: 1,
      table_id: 1,
      session_id: "mock-session-001",
      order_number: orderNumber,
      status: "PENDING",
      total_amount: totalAmount,
      items,
      created_at: now,
      updated_at: now,
    };
    mockOrders.push(newOrder);
    orderCounter++;

    const response: OrderCreateResponse = {
      order_number: orderNumber,
      total_amount: totalAmount,
      order: newOrder,
    };
    return response;
  }

  // 주문 내역 조회
  if (path === "/api/customer/orders" && method === "GET") {
    const response: OrderListResponse = { orders: [...mockOrders] };
    return response;
  }

  throw new Error(`Mock handler not found: ${method} ${path}`);
}
