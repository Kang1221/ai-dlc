import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "@/contexts/CartContext";
import React from "react";
import type { Menu } from "@/types/models";

function wrapper({ children }: { children: React.ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}

const mockMenu: Menu = {
  id: 1,
  store_id: 1,
  name: "크루아상",
  price: 4500,
  description: "버터 풍미 가득한 크루아상",
  category: "BREAD",
  image_url: null,
  display_order: 1,
  created_at: "2026-04-30T00:00:00Z",
  updated_at: "2026-04-30T00:00:00Z",
};

const mockMenu2: Menu = {
  id: 2,
  store_id: 1,
  name: "아메리카노",
  price: 4500,
  description: "에스프레소 아메리카노",
  category: "BEVERAGE",
  image_url: null,
  display_order: 1,
  created_at: "2026-04-30T00:00:00Z",
  updated_at: "2026-04-30T00:00:00Z",
};

describe("CartContext", () => {
  it("초기 장바구니는 비어있다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.items).toEqual([]);
    expect(result.current.totalAmount).toBe(0);
    expect(result.current.itemCount).toBe(0);
  });

  it("메뉴를 장바구니에 추가한다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].name).toBe("크루아상");
    expect(result.current.items[0].quantity).toBe(1);
    expect(result.current.totalAmount).toBe(4500);
    expect(result.current.itemCount).toBe(1);
  });

  it("같은 메뉴를 추가하면 수량이 증가한다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
      result.current.addItem(mockMenu);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.totalAmount).toBe(9000);
    expect(result.current.itemCount).toBe(2);
  });

  it("수량을 변경한다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
    });

    act(() => {
      result.current.updateQuantity(mockMenu.id, 5);
    });

    expect(result.current.items[0].quantity).toBe(5);
    expect(result.current.totalAmount).toBe(22500);
  });

  it("수량을 0으로 변경하면 아이템이 제거된다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
    });

    act(() => {
      result.current.updateQuantity(mockMenu.id, 0);
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalAmount).toBe(0);
  });

  it("아이템을 제거한다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
      result.current.addItem(mockMenu2);
    });

    expect(result.current.items).toHaveLength(2);

    act(() => {
      result.current.removeItem(mockMenu.id);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].name).toBe("아메리카노");
  });

  it("장바구니를 비운다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
      result.current.addItem(mockMenu2);
    });

    act(() => {
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.totalAmount).toBe(0);
    expect(result.current.itemCount).toBe(0);
  });

  it("수량은 99를 초과할 수 없다", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addItem(mockMenu);
    });

    act(() => {
      result.current.updateQuantity(mockMenu.id, 100);
    });

    expect(result.current.items[0].quantity).toBe(99);
  });

  it("CartProvider 없이 useCart 호출 시 에러를 던진다", () => {
    expect(() => {
      renderHook(() => useCart());
    }).toThrow("useCart must be used within a CartProvider");
  });
});
