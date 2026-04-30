"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";
import { Suspense } from "react";

/**
 * OrderSuccessPage — 주문 성공 표시, 5초 후 리다이렉트 (US-C12)
 */
function OrderSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber") ?? "";
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      router.push("/");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
      <h1 className="text-2xl font-bold mb-2">주문이 완료되었습니다!</h1>
      {orderNumber && (
        <p className="text-lg text-muted-foreground mb-2" data-testid="order-success-number">
          주문번호: <span className="font-semibold text-foreground">{orderNumber}</span>
        </p>
      )}
      <p className="text-sm text-muted-foreground mb-6">
        잠시 후 메뉴 화면으로 이동합니다.
      </p>
      <p className="text-sm text-muted-foreground" data-testid="order-success-countdown">
        {countdown}초 후 자동 이동
      </p>
      <button
        onClick={() => router.push("/")}
        className="mt-4 text-primary underline text-sm"
        data-testid="order-success-go-menu"
      >
        바로 메뉴로 이동
      </button>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
