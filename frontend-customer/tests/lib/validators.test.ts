import { describe, it, expect } from "vitest";
import {
  validateStoreId,
  validateTableNumber,
  validatePassword,
  validateQuantity,
} from "@/lib/validators";

describe("validators", () => {
  describe("validateStoreId", () => {
    it("유효한 매장 식별자를 통과시킨다", () => {
      expect(validateStoreId("bakery-01")).toEqual({ valid: true });
      expect(validateStoreId("myBakery123")).toEqual({ valid: true });
    });

    it("빈 문자열을 거부한다", () => {
      expect(validateStoreId("").valid).toBe(false);
      expect(validateStoreId("  ").valid).toBe(false);
    });

    it("50자 초과를 거부한다", () => {
      const long = "a".repeat(51);
      expect(validateStoreId(long).valid).toBe(false);
    });

    it("특수문자를 거부한다", () => {
      expect(validateStoreId("bakery@01").valid).toBe(false);
      expect(validateStoreId("빵집").valid).toBe(false);
      expect(validateStoreId("bakery 01").valid).toBe(false);
    });
  });

  describe("validateTableNumber", () => {
    it("유효한 테이블 번호를 통과시킨다", () => {
      expect(validateTableNumber(1)).toEqual({ valid: true });
      expect(validateTableNumber(999)).toEqual({ valid: true });
      expect(validateTableNumber("5")).toEqual({ valid: true });
    });

    it("범위 밖 숫자를 거부한다", () => {
      expect(validateTableNumber(0).valid).toBe(false);
      expect(validateTableNumber(1000).valid).toBe(false);
      expect(validateTableNumber(-1).valid).toBe(false);
    });

    it("정수가 아닌 값을 거부한다", () => {
      expect(validateTableNumber("abc").valid).toBe(false);
      expect(validateTableNumber(1.5).valid).toBe(false);
    });
  });

  describe("validatePassword", () => {
    it("유효한 비밀번호를 통과시킨다", () => {
      expect(validatePassword("password123")).toEqual({ valid: true });
      expect(validatePassword("a".repeat(128))).toEqual({ valid: true });
    });

    it("빈 비밀번호를 거부한다", () => {
      expect(validatePassword("").valid).toBe(false);
    });

    it("8자 미만을 거부한다", () => {
      expect(validatePassword("short").valid).toBe(false);
      expect(validatePassword("1234567").valid).toBe(false);
    });

    it("128자 초과를 거부한다", () => {
      expect(validatePassword("a".repeat(129)).valid).toBe(false);
    });
  });

  describe("validateQuantity", () => {
    it("유효한 수량을 통과시킨다", () => {
      expect(validateQuantity(1)).toEqual({ valid: true });
      expect(validateQuantity(99)).toEqual({ valid: true });
    });

    it("범위 밖 수량을 거부한다", () => {
      expect(validateQuantity(0).valid).toBe(false);
      expect(validateQuantity(100).valid).toBe(false);
    });

    it("정수가 아닌 값을 거부한다", () => {
      expect(validateQuantity(1.5).valid).toBe(false);
    });
  });
});
