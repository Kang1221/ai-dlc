import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/StatusBadge";

describe("StatusBadge", () => {
  it("대기중 상태를 표시한다", () => {
    render(<StatusBadge status="PENDING" />);
    expect(screen.getByText("대기중")).toBeInTheDocument();
  });

  it("접수 상태를 표시한다", () => {
    render(<StatusBadge status="ACCEPTED" />);
    expect(screen.getByText("접수")).toBeInTheDocument();
  });

  it("준비중 상태를 표시한다", () => {
    render(<StatusBadge status="PREPARING" />);
    expect(screen.getByText("준비중")).toBeInTheDocument();
  });

  it("완료 상태를 표시한다", () => {
    render(<StatusBadge status="COMPLETED" />);
    expect(screen.getByText("완료")).toBeInTheDocument();
  });

  it("올바른 data-testid를 가진다", () => {
    render(<StatusBadge status="PENDING" />);
    expect(screen.getByTestId("status-badge-pending")).toBeInTheDocument();
  });
});
