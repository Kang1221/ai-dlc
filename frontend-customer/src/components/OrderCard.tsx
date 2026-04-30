"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPrice, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/models";

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <Card data-testid={`order-card-${order.id}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold" data-testid={`order-card-number-${order.id}`}>
              {order.order_number}
            </p>
            <p className="text-xs text-muted-foreground">{formatDateTime(order.created_at)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-1">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between text-sm">
              <span>
                {item.menu_name} x {item.quantity}
              </span>
              <span className="text-muted-foreground">{formatPrice(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between mt-3 pt-2 border-t">
          <span className="font-medium text-sm">합계</span>
          <span className="font-bold" data-testid={`order-card-total-${order.id}`}>
            {formatPrice(order.total_amount)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
