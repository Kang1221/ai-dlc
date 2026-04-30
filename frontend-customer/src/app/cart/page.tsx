"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CartItem } from "@/components/CartItem";
import { CartSummary } from "@/components/CartSummary";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { apiClient } from "@/lib/api-client";

/**
 * CartPage — 장바구니 관리 + 주문 확정 (US-C06~C12, US-E01)
 */
export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { items, totalAmount, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/setup");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleOrder = async () => {
    if (items.length === 0) return;

    setIsOrdering(true);
    setError("");

    try {
      const response = await apiClient.createOrder({
        items: items.map((item) => ({
          menu_id: item.menuId,
          quantity: item.quantity,
        })),
      });

      clearCart();
      router.push(`/order-success?orderNumber=${response.order_number}`);
    } catch (err) {
      // US-E01: 주문 실패 시 장바구니 유지
      const message = err instanceof Error ? err.message : "주문에 실패했습니다. 다시 시도해주세요.";
      setError(message);
    } finally {
      setIsOrdering(false);
    }
  };

  if (authLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center gap-3 p-4 border-b">
        <Link href="/" className="touch-target flex items-center justify-center" aria-label="메뉴로 돌아가기">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-bold">장바구니</h1>
        {itemCount > 0 && (
          <span className="text-sm text-muted-foreground">({itemCount}개)</span>
        )}
      </header>

      <div className="flex-1 p-4">
        {items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-4xl mb-4">🛒</p>
            <p>장바구니가 비어있습니다.</p>
            <Link href="/" className="text-primary underline text-sm mt-2 inline-block">
              메뉴 보러가기
            </Link>
          </div>
        ) : (
          <div data-testid="cart-items-list">
            {items.map((item) => (
              <CartItem
                key={item.menuId}
                item={item}
                onIncrease={() => updateQuantity(item.menuId, item.quantity + 1)}
                onDecrease={() => updateQuantity(item.menuId, item.quantity - 1)}
                onRemove={() => removeItem(item.menuId)}
              />
            ))}
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive mt-4 text-center" role="alert" data-testid="cart-order-error">
            {error}
          </p>
        )}
      </div>

      <CartSummary
        totalAmount={totalAmount}
        itemCount={itemCount}
        onOrder={handleOrder}
        onClear={clearCart}
        isOrdering={isOrdering}
      />
    </div>
  );
}
