"use client";

import { ShoppingCart, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

interface CartSummaryProps {
  totalAmount: number;
  itemCount: number;
  onOrder: () => void;
  onClear: () => void;
  isOrdering?: boolean;
}

export function CartSummary({ totalAmount, itemCount, onOrder, onClear, isOrdering = false }: CartSummaryProps) {
  const isEmpty = itemCount === 0;

  return (
    <div className="sticky bottom-0 border-t bg-background p-4 space-y-3" data-testid="cart-summary">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">총 {itemCount}개</p>
          <p className="text-xl font-bold" data-testid="cart-summary-total">
            {formatPrice(totalAmount)}
          </p>
        </div>
        {!isEmpty && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="text-destructive hover:text-destructive"
            data-testid="cart-summary-clear"
          >
            <Trash className="h-4 w-4 mr-1" />
            비우기
          </Button>
        )}
      </div>

      <Button
        className="w-full"
        size="lg"
        onClick={onOrder}
        disabled={isEmpty || isOrdering}
        data-testid="cart-summary-order"
      >
        <ShoppingCart className="h-4 w-4 mr-2" />
        {isOrdering ? "주문 중..." : `주문하기 (${formatPrice(totalAmount)})`}
      </Button>
    </div>
  );
}
