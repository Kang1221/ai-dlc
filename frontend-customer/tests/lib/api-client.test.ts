import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiClient, ApiError } from "@/lib/api-client";

// 목업 모드에서 테스트 (NEXT_PUBLIC_API_URL 미설정)
describe("apiClient (mock mode)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("setupTable", () => {
    it("테이블 설정 후 인증 응답을 반환한다", async () => {
      const result = await apiClient.setupTable({
        store_identifier: "bakery-01",
        table_number: 1,
        password: "password123",
      });
      expect(result.token).toBeDefined();
      expect(result.store_id).toBe(1);
      expect(result.table_id).toBe(1);
      expect(result.table_number).toBe(1);
    });
  });

  describe("loginTable", () => {
    it("로그인 후 인증 응답을 반환한다", async () => {
      const result = await apiClient.loginTable({
        store_identifier: "bakery-01",
        table_number: 1,
        password: "password123",
      });
      expect(result.token).toBeDefined();
      expect(result.store_id).toBe(1);
    });
  });

  describe("getMenus", () => {
    it("전체 메뉴 목록을 반환한다", async () => {
      const result = await apiClient.getMenus();
      expect(result.menus).toBeDefined();
      expect(result.menus.length).toBeGreaterThan(0);
    });

    it("카테고리별 메뉴를 필터링한다", async () => {
      const result = await apiClient.getMenus("BREAD");
      expect(result.menus.every((m) => m.category === "BREAD")).toBe(true);
    });
  });

  describe("createOrder", () => {
    it("주문을 생성하고 주문 번호를 반환한다", async () => {
      const result = await apiClient.createOrder({
        items: [
          { menu_id: 1, quantity: 2 },
          { menu_id: 11, quantity: 1 },
        ],
      });
      expect(result.order_number).toBeDefined();
      expect(result.order_number).toMatch(/^ORD-/);
      expect(result.total_amount).toBeGreaterThan(0);
      expect(result.order).toBeDefined();
    });
  });

  describe("getOrders", () => {
    it("주문 내역을 반환한다", async () => {
      const result = await apiClient.getOrders();
      expect(result.orders).toBeDefined();
      expect(Array.isArray(result.orders)).toBe(true);
    });
  });
});

describe("ApiError", () => {
  it("상태 코드와 메시지를 포함한다", () => {
    const error = new ApiError(404, "Not found");
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("Not found");
    expect(error.name).toBe("ApiError");
  });
});
