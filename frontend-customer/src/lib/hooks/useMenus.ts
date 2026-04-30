"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { apiClient } from "@/lib/api-client";
import type { Menu } from "@/types/models";
import type { Category } from "@/types/enums";

interface CacheEntry {
  data: Menu[];
  timestamp: number;
}

const CACHE_TTL = 5 * 60 * 1000; // 5분

/**
 * 메뉴 데이터 조회 훅 (메모리 캐싱 포함)
 */
export function useMenus(category?: Category) {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());

  const fetchMenus = useCallback(
    async (forceRefresh = false) => {
      const cacheKey = category ?? "ALL";
      const cached = cacheRef.current.get(cacheKey);

      // 캐시 유효성 확인
      if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL) {
        setMenus(cached.data);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await apiClient.getMenus(category);
        const sortedMenus = response.menus.sort((a, b) => a.display_order - b.display_order);

        cacheRef.current.set(cacheKey, {
          data: sortedMenus,
          timestamp: Date.now(),
        });

        setMenus(sortedMenus);
      } catch (err) {
        const message = err instanceof Error ? err.message : "메뉴를 불러오는데 실패했습니다.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [category]
  );

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus]);

  const refetch = useCallback(() => fetchMenus(true), [fetchMenus]);

  return { menus, isLoading, error, refetch };
}
