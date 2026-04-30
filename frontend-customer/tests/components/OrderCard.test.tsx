import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { OrderCard } from "@/components/OrderCard";
import type { Order } from "@/types/models";

const mockOrder: Order = {
  id: 1,
  store_id: 1,
  table_id: 1,
  session_id: "session-001",
  order_number: "ORD-20260430-0001",
  status: "PREPARING",
  total_amount: 9000,
  items: [
    { id: 1, order_id: 1, menu_id: 1, menu_name: "크루아상", quantity: 1, unit_price: 4500, subtotal: 4500 },
    { id: 2, order_id: 1, menu_id: 11, menu_name: "아메리카노", quantity: 1, unit_price: 4500, subtotal: 4500 },
  ],
  created_at: "2026-04-30T09:00:00Z",
  updated_at: "2026-04-30T09:05:00Z",
};

describe("OrderCard", () => {
  it("주문 번호를 표시한다", () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByTestId("order-card-number-1")).toHaveTextContent("ORD-20260430-0001");
  });

  it("주문 상태를 표시한다", () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText("준비중")).toBeInTheDocument();
  });

  it("주문 항목을 표시한다", () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByText("크루아상 x 1")).toBeInTheDocument();
    expect(screen.getByText("아메리카노 x 1")).toBeInTheDocument();
  });

  it("총 금액을 표시한다", () => {
    render(<OrderCard order={mockOrder} />);
    expect(screen.getByTestId("order-card-total-1")).toHaveTextContent("9,000원");
  });
});
