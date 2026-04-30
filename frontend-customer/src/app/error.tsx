"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

/**
 * 루트 Error Boundary (SECURITY-15)
 * 전체 앱 크래시 방지, 사용자 친화적 에러 표시
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 에러 로깅 (개발 모드에서만 콘솔 출력)
    if (process.env.NODE_ENV === "development") {
      console.error("Application error:", error);
    }
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
      <h2 className="text-xl font-semibold mb-2">문제가 발생했습니다</h2>
      <p className="text-muted-foreground mb-6">
        일시적인 오류가 발생했습니다. 다시 시도해주세요.
      </p>
      <Button onClick={reset} data-testid="error-retry-button">
        다시 시도
      </Button>
    </div>
  );
}
