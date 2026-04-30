import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { OrderStatus, OrderStatusLabel } from "@/types/enums";

interface StatusBadgeProps {
  status: OrderStatus;
}

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "bg-gray-100 text-gray-700 border-gray-200",
  ACCEPTED: "bg-blue-100 text-blue-700 border-blue-200",
  PREPARING: "bg-orange-100 text-orange-700 border-orange-200",
  COMPLETED: "bg-green-100 text-green-700 border-green-200",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(statusStyles[status])}
      data-testid={`status-badge-${status.toLowerCase()}`}
    >
      {OrderStatusLabel[status]}
    </Badge>
  );
}
