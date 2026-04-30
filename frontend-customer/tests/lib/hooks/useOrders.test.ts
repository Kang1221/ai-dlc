import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useOrders } from "@/lib/hooks/useOrders";

describe("useOrders", () => {
  it("주문 내역을 로딩한다", async () => {
    const { result } = renderHook(() => useOrders());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.orders).toBeDefined();
    expect(result.current.error).toBeNull();
  });

  it("주문이 시간 역순으로 정렬된다", async () => {
    const { result } = renderHook(() => useOrders());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const orders = result.current.orders;
    for (let i = 1; i < orders.length; i++) {
      const prev = new Date(orders[i - 1].created_at).getTime();
      const curr = new Date(orders[i].created_at).getTime();
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });
});
