/** localStorage 키 상수 */
export const STORAGE_KEYS = {
  AUTH_TOKEN: "bakery_auth_token",
  AUTH_INFO: "bakery_auth_info",
  CART_ITEMS: "bakery_cart_items",
} as const;

/**
 * localStorage에서 안전하게 값을 읽어옵니다.
 * JSON 파싱 실패 또는 localStorage 접근 불가 시 기본값을 반환합니다.
 */
export function safeGetItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * localStorage에 안전하게 값을 저장합니다.
 * 용량 초과 또는 접근 불가 시 false를 반환합니다.
 */
export function safeSetItem(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * localStorage에서 안전하게 값을 삭제합니다.
 */
export function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // graceful fail
  }
}
