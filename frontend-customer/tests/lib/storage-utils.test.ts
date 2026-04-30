import { describe, it, expect, beforeEach, vi } from "vitest";
import { safeGetItem, safeSetItem, safeRemoveItem, STORAGE_KEYS } from "@/lib/storage-utils";

describe("storage-utils", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("STORAGE_KEYS", () => {
    it("올바른 키 상수를 정의한다", () => {
      expect(STORAGE_KEYS.AUTH_TOKEN).toBe("bakery_auth_token");
      expect(STORAGE_KEYS.AUTH_INFO).toBe("bakery_auth_info");
      expect(STORAGE_KEYS.CART_ITEMS).toBe("bakery_cart_items");
    });
  });

  describe("safeGetItem", () => {
    it("저장된 값을 JSON 파싱하여 반환한다", () => {
      localStorage.setItem("test", JSON.stringify({ name: "크루아상" }));
      const result = safeGetItem("test", null);
      expect(result).toEqual({ name: "크루아상" });
    });

    it("키가 없으면 기본값을 반환한다", () => {
      const result = safeGetItem("nonexistent", "default");
      expect(result).toBe("default");
    });

    it("JSON 파싱 실패 시 기본값을 반환한다", () => {
      localStorage.setItem("bad", "not-json{");
      const result = safeGetItem("bad", []);
      expect(result).toEqual([]);
    });

    it("localStorage 접근 실패 시 기본값을 반환한다", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("Access denied");
      });
      const result = safeGetItem("test", "fallback");
      expect(result).toBe("fallback");
      vi.restoreAllMocks();
    });
  });

  describe("safeSetItem", () => {
    it("값을 JSON 직렬화하여 저장하고 true를 반환한다", () => {
      const result = safeSetItem("test", { price: 3000 });
      expect(result).toBe(true);
      expect(localStorage.getItem("test")).toBe(JSON.stringify({ price: 3000 }));
    });

    it("저장 실패 시 false를 반환한다", () => {
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("QuotaExceeded");
      });
      const result = safeSetItem("test", "value");
      expect(result).toBe(false);
      vi.restoreAllMocks();
    });
  });

  describe("safeRemoveItem", () => {
    it("키를 삭제한다", () => {
      localStorage.setItem("test", "value");
      safeRemoveItem("test");
      expect(localStorage.getItem("test")).toBeNull();
    });

    it("삭제 실패 시 에러를 던지지 않는다", () => {
      vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
        throw new Error("Access denied");
      });
      expect(() => safeRemoveItem("test")).not.toThrow();
      vi.restoreAllMocks();
    });
  });
});
