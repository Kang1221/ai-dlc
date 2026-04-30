"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { validateStoreId, validateTableNumber, validatePassword } from "@/lib/validators";

/**
 * SetupPage — 테이블 초기 설정 (US-C01, US-E03)
 */
export default function SetupPage() {
  const router = useRouter();
  const { setup } = useAuth();

  const [storeId, setStoreId] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // 클라이언트 측 검증
    const storeValidation = validateStoreId(storeId);
    if (!storeValidation.valid) {
      setError(storeValidation.error!);
      return;
    }

    const tableValidation = validateTableNumber(tableNumber);
    if (!tableValidation.valid) {
      setError(tableValidation.error!);
      return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.error!);
      return;
    }

    setIsLoading(true);

    try {
      await setup({
        store_identifier: storeId,
        table_number: parseInt(tableNumber, 10),
        password: password,
      });
      router.push("/");
    } catch (err) {
      const message = err instanceof Error ? err.message : "설정에 실패했습니다. 다시 시도해주세요.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-4xl mb-2">🍞</div>
          <CardTitle className="text-2xl">빵집 테이블오더</CardTitle>
          <CardDescription>테이블 초기 설정을 진행해주세요</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4" data-testid="setup-form">
            <div className="space-y-2">
              <label htmlFor="storeId" className="text-sm font-medium">
                매장 식별자
              </label>
              <Input
                id="storeId"
                type="text"
                placeholder="예: bakery-gangnam"
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
                required
                data-testid="setup-store-id"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="tableNumber" className="text-sm font-medium">
                테이블 번호
              </label>
              <Input
                id="tableNumber"
                type="number"
                placeholder="예: 1"
                min={1}
                max={999}
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                required
                data-testid="setup-table-number"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                비밀번호
              </label>
              <Input
                id="password"
                type="password"
                placeholder="8자 이상"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="setup-password"
              />
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert" data-testid="setup-error">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isLoading}
              data-testid="setup-submit"
            >
              {isLoading ? "설정 중..." : "설정 완료"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
