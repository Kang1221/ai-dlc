import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartItem } from "@/components/CartItem";

const mockItem = {
  menuId: 1,
  name: "크루아상",
  price: 4500,
  quantity: 2,
  imageUrl: null,
};

describe("CartItem", () => {
  it("아이템 이름, 가격, 수량을 표시한다", () => {
    render(
      <CartItem item={mockItem} onIncrease={vi.fn()} onDecrease={vi.fn()} onRemove={vi.fn()} />
    );
    expect(screen.getByText("크루아상")).toBeInTheDocument();
    expect(screen.getByText("4,500원")).toBeInTheDocument();
    expect(screen.getByTestId("cart-item-quantity-1")).toHaveTextContent("2");
    expect(screen.getByText("9,000원")).toBeInTheDocument(); // 소계
  });

  it("증가 버튼 클릭 시 onIncrease가 호출된다", async () => {
    const user = userEvent.setup();
    const onIncrease = vi.fn();
    render(
      <CartItem item={mockItem} onIncrease={onIncrease} onDecrease={vi.fn()} onRemove={vi.fn()} />
    );

    await user.click(screen.getByLabelText("크루아상 수량 증가"));
    expect(onIncrease).toHaveBeenCalledTimes(1);
  });

  it("감소 버튼 클릭 시 onDecrease가 호출된다", async () => {
    const user = userEvent.setup();
    const onDecrease = vi.fn();
    render(
      <CartItem item={mockItem} onIncrease={vi.fn()} onDecrease={onDecrease} onRemove={vi.fn()} />
    );

    await user.click(screen.getByLabelText("크루아상 수량 감소"));
    expect(onDecrease).toHaveBeenCalledTimes(1);
  });

  it("삭제 버튼 클릭 시 onRemove가 호출된다", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <CartItem item={mockItem} onIncrease={vi.fn()} onDecrease={vi.fn()} onRemove={onRemove} />
    );

    await user.click(screen.getByLabelText("크루아상 삭제"));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
