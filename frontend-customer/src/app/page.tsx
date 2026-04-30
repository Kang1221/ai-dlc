"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CategoryNav } from "@/components/CategoryNav";
import { MenuCard } from "@/components/MenuCard";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useMenus } from "@/lib/hooks/useMenus";
import type { Category } from "@/types/enums";

/**
 * MenuPage — 카테고리별 메뉴 조회 + 장바구니 추가 (US-C02~C05)
 */
export default function MenuPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { addItem } = useCart();
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(undefined);
  const { menus, isLoading, error, refetch } = useMenus(selectedCategory);

  // 미인증 시 설정 페이지로 리다이렉트
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/setup");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 pb-0">
        <h1 className="text-xl font-bold">🍞 메뉴</h1>
      </header>

      <CategoryNav selectedCategory={selectedCategory} onSelect={setSelectedCategory} />

      <div className="flex-1 p-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-lg border bg-muted animate-pulse aspect-[3/4]" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8" data-testid="menu-error">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={refetch}
              className="text-primary underline text-sm"
              data-testid="menu-retry"
            >
              다시 시도
            </button>
          </div>
        ) : menus.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>등록된 메뉴가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3" data-testid="menu-grid">
            {menus.map((menu) => (
              <MenuCard key={menu.id} menu={menu} onAddToCart={addItem} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
