import { describe, it, expect, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useMenus } from "@/lib/hooks/useMenus";

// apiClient는 mock mode에서 동작
describe("useMenus", () => {
  it("메뉴 목록을 로딩한다", async () => {
    const { result } = renderHook(() => useMenus());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.menus.length).toBeGreaterThan(0);
    expect(result.current.error).toBeNull();
  });

  it("카테고리별 메뉴를 필터링한다", async () => {
    const { result } = renderHook(() => useMenus("BREAD"));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.menus.every((m) => m.category === "BREAD")).toBe(true);
  });

  it("메뉴가 display_order 순으로 정렬된다", async () => {
    const { result } = renderHook(() => useMenus());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // 같은 카테고리 내에서 display_order 순 확인
    const breadMenus = result.current.menus.filter((m) => m.category === "BREAD");
    for (let i = 1; i < breadMenus.length; i++) {
      expect(breadMenus[i].display_order).toBeGreaterThanOrEqual(breadMenus[i - 1].display_order);
    }
  });
});
