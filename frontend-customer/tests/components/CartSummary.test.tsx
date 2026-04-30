import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartSummary } from "@/components/CartSummary";

describe("CartSummary", () => {
  it("총 금액과 아이템 수를 표시한다", () => {
    render(
      <CartSummary totalAmount={13500} itemCount={3} onOrder={vi.fn()} onClear={vi.fn()} />
    );
    expect(screen.getByTestId("cart-summary-total")).toHaveTextContent("13,500원");
    expect(screen.getByText("총 3개")).toBeInTheDocument();
  });

  it("장바구니가 비어있으면 주문 버튼이 비활성화된다", () => {
    render(
      <CartSummary totalAmount={0} itemCount={0} onOrder={vi.fn()} onClear={vi.fn()} />
    );
    expect(screen.getByTestId("cart-summary-order")).toBeDisabled();
  });

  it("주문 버튼 클릭 시 onOrder가 호출된다", async () => {
    const user = userEvent.setup();
    const onOrder = vi.fn();
    render(
      <CartSummary totalAmount={4500} itemCount={1} onOrder={onOrder} onClear={vi.fn()} />
    );

    await user.click(screen.getByTestId("cart-summary-order"));
    expect(onOrder).toHaveBeenCalledTimes(1);
  });

  it("비우기 버튼 클릭 시 onClear가 호출된다", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <CartSummary totalAmount={4500} itemCount={1} onOrder={vi.fn()} onClear={onClear} />
    );

    await user.click(screen.getByTestId("cart-summary-clear"));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("주문 중일 때 버튼이 비활성화된다", () => {
    render(
      <CartSummary totalAmount={4500} itemCount={1} onOrder={vi.fn()} onClear={vi.fn()} isOrdering />
    );
    expect(screen.getByTestId("cart-summary-order")).toBeDisabled();
    expect(screen.getByText("주문 중...")).toBeInTheDocument();
  });
});
