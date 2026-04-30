import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryNav } from "@/components/CategoryNav";

describe("CategoryNav", () => {
  it("전체 버튼과 모든 카테고리 버튼을 렌더링한다", () => {
    render(<CategoryNav selectedCategory={undefined} onSelect={vi.fn()} />);
    expect(screen.getByText("전체")).toBeInTheDocument();
    expect(screen.getByText("빵")).toBeInTheDocument();
    expect(screen.getByText("케이크")).toBeInTheDocument();
    expect(screen.getByText("샌드위치")).toBeInTheDocument();
    expect(screen.getByText("음료")).toBeInTheDocument();
    expect(screen.getByText("디저트")).toBeInTheDocument();
  });

  it("카테고리 클릭 시 onSelect가 호출된다", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CategoryNav selectedCategory={undefined} onSelect={onSelect} />);

    await user.click(screen.getByText("빵"));
    expect(onSelect).toHaveBeenCalledWith("BREAD");
  });

  it("전체 클릭 시 undefined로 onSelect가 호출된다", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CategoryNav selectedCategory="BREAD" onSelect={onSelect} />);

    await user.click(screen.getByText("전체"));
    expect(onSelect).toHaveBeenCalledWith(undefined);
  });
});
