"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/OrderCard";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/lib/hooks/useOrders";

/**
 * OrderHistoryPage — 현재 세션 주문 내역 조회 (US-C13, US-C14)
 */
export default function OrderHistoryPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { orders, isLoading, error, refetch } = useOrders();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/setup");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <Link href="/" className="touch-target flex items-center justify-center" aria-label="메뉴로 돌아가기">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-xl font-bold">주문 내역</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={refetch}
          disabled={isLoading}
          aria-label="새로고침"
          data-testid="orders-refresh"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </header>

      <div className="flex-1 p-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-lg border bg-muted animate-pulse h-32" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8" data-testid="orders-error">
            <p className="text-destructive mb-4">{error}</p>
            <button onClick={refetch} className="text-primary underline text-sm">
              다시 시도
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-4xl mb-4">📋</p>
            <p>주문 내역이 없습니다.</p>
            <Link href="/" className="text-primary underline text-sm mt-2 inline-block">
              메뉴 보러가기
            </Link>
          </div>
        ) : (
          <div className="space-y-3" data-testid="orders-list">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
