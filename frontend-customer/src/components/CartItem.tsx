"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { CartItem as CartItemType } from "@/types/models";

interface CartItemProps {
  item: CartItemType;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}

export function CartItem({ item, onIncrease, onDecrease, onRemove }: CartItemProps) {
  return (
    <div
      className="flex items-center gap-3 py-3 border-b last:border-b-0"
      data-testid={`cart-item-${item.menuId}`}
    >
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-sm truncate">{item.name}</h4>
        <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
      </div>

      <div className="flex items-center gap-1">
        <Button
          size="icon"
          variant="outline"
          className="h-8 w-8"
          onClick={onDecrease}
          aria-label={`${item.name} 수량 감소`}
          data-testid={`cart-item-decrease-${item.menuId}`}
        >
          <Minus className="h-3 w-3" />
        </Button>

        <span
          className="w-8 text-center text-sm font-medium"
          data-testid={`cart-item-quantity-${item.menuId}`}
        >
          {item.quantity}
        </span>

        <Button
          size="icon"
          variant="outline"
          className="h-8 w-8"
          onClick={onIncrease}
          disabled={item.quantity >= 99}
          aria-label={`${item.name} 수량 증가`}
          data-testid={`cart-item-increase-${item.menuId}`}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <div className="text-right min-w-[70px]">
        <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
      </div>

      <Button
        size="icon"
        variant="ghost"
        className="h-8 w-8 text-destructive hover:text-destructive"
        onClick={onRemove}
        aria-label={`${item.name} 삭제`}
        data-testid={`cart-item-remove-${item.menuId}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
