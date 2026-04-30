import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MenuCard } from "@/components/MenuCard";
import type { Menu } from "@/types/models";

const mockMenu: Menu = {
  id: 1,
  store_id: 1,
  name: "크루아상",
  price: 4500,
  description: "버터 풍미 가득한 크루아상",
  category: "BREAD",
  image_url: null,
  display_order: 1,
  created_at: "2026-04-30T00:00:00Z",
  updated_at: "2026-04-30T00:00:00Z",
};

describe("MenuCard", () => {
  it("메뉴 이름, 가격, 설명을 표시한다", () => {
    render(<MenuCard menu={mockMenu} onAddToCart={vi.fn()} />);
    expect(screen.getByText("크루아상")).toBeInTheDocument();
    expect(screen.getByText("4,500원")).toBeInTheDocument();
    expect(screen.getByText("버터 풍미 가득한 크루아상")).toBeInTheDocument();
  });

  it("추가 버튼 클릭 시 onAddToCart가 호출된다", async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    render(<MenuCard menu={mockMenu} onAddToCart={onAddToCart} />);

    await user.click(screen.getByLabelText("크루아상 장바구니에 추가"));
    expect(onAddToCart).toHaveBeenCalledWith(mockMenu);
  });

  it("이미지가 없으면 기본 아이콘을 표시한다", () => {
    render(<MenuCard menu={mockMenu} onAddToCart={vi.fn()} />);
    expect(screen.getByText("🍞")).toBeInTheDocument();
  });

  it("data-testid 속성이 올바르게 설정된다", () => {
    render(<MenuCard menu={mockMenu} onAddToCart={vi.fn()} />);
    expect(screen.getByTestId("menu-card-1")).toBeInTheDocument();
    expect(screen.getByTestId("menu-card-add-1")).toBeInTheDocument();
  });
});
