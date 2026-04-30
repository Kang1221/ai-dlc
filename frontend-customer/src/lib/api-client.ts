import { mockDataHandler } from "./mock-data";
import { safeGetItem, STORAGE_KEYS } from "./storage-utils";
import type {
  AuthResponse,
  SetupRequest,
  LoginRequest,
  OrderCreateRequest,
  OrderCreateResponse,
  MenuListResponse,
  OrderListResponse,
} from "@/types/api";
import type { Category } from "@/types/enums";

/** API 에러 클래스 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** 사용자 친화적 에러 메시지 매핑 (SECURITY-09) */
function getUserMessage(statusCode: number): string {
  switch (statusCode) {
    case 400:
      return "입력 정보를 확인해주세요.";
    case 401:
      return "인증이 필요합니다. 다시 로그인해주세요.";
    case 403:
      return "접근 권한이 없습니다.";
    case 404:
      return "요청한 정보를 찾을 수 없습니다.";
    case 429:
      return "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.";
    default:
      return "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
const USE_MOCK = !BASE_URL;

/**
 * 지수 백오프 재시도 fetch (GET 요청만)
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries: number = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      if (response.ok || response.status < 500) {
        return response;
      }

      // 5xx 에러이고 GET 요청이면 재시도
      if (options.method === "GET" && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // 네트워크 에러이고 GET 요청이면 재시도
      if (options.method === "GET" && attempt < maxRetries) {
        const backoffMs = Math.pow(2, attempt) * 1000;
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        continue;
      }
    }
  }

  throw lastError ?? new Error("요청에 실패했습니다.");
}

/**
 * 기본 API 요청 함수
 */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  // 목업 모드
  if (USE_MOCK) {
    return mockDataHandler(method, path, body) as Promise<T>;
  }

  // 실제 API 호출
  const token = safeGetItem<string>(STORAGE_KEYS.AUTH_TOKEN, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const options: RequestInit = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetchWithRetry(`${BASE_URL}${path}`, options);

  if (!response.ok) {
    const userMessage = getUserMessage(response.status);
    throw new ApiError(response.status, userMessage);
  }

  return response.json() as Promise<T>;
}

/** API 클라이언트 */
export const apiClient = {
  /** 테이블 초기 설정 */
  setupTable(data: SetupRequest): Promise<AuthResponse> {
    return request<AuthResponse>("POST", "/api/customer/auth/setup", data);
  },

  /** 테이블 로그인 */
  loginTable(data: LoginRequest): Promise<AuthResponse> {
    return request<AuthResponse>("POST", "/api/customer/auth/login", data);
  },

  /** 메뉴 목록 조회 */
  getMenus(category?: Category): Promise<MenuListResponse> {
    const query = category ? `?category=${category}` : "";
    return request<MenuListResponse>("GET", `/api/customer/menus${query}`);
  },

  /** 주문 생성 */
  createOrder(data: OrderCreateRequest): Promise<OrderCreateResponse> {
    return request<OrderCreateResponse>("POST", "/api/customer/orders", data);
  },

  /** 주문 내역 조회 */
  getOrders(): Promise<OrderListResponse> {
    return request<OrderListResponse>("GET", "/api/customer/orders");
  },
};
