import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TableCard from '@/components/TableCard';
import { TableSummary, OrderStatus } from '@/types';

const mockTable: TableSummary = {
  id: 1,
  table_number: 1,
  total_amount: 13000,
  recent_orders: [
    {
      id: 1, store_id: 1, table_id: 1, session_id: 's1',
      order_number: 'ORD-20260430-0001', status: OrderStatus.PENDING,
      total_amount: 13000, items: [], created_at: '', updated_at: '',
    },
  ],
  has_new_order: true,
};

describe('TableCard', () => {
  it('테이블 번호와 총 주문액을 표시한다', () => {
    render(<TableCard table={mockTable} onClick={jest.fn()} />);
    expect(screen.getByText('테이블 1')).toBeInTheDocument();
    expect(screen.getByText('₩13,000')).toBeInTheDocument();
  });

  it('신규 주문이 있으면 NEW 배지를 표시한다', () => {
    render(<TableCard table={mockTable} onClick={jest.fn()} />);
    expect(screen.getByText('NEW')).toBeInTheDocument();
  });

  it('클릭 시 onClick이 호출된다', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<TableCard table={mockTable} onClick={onClick} />);
    await user.click(screen.getByTestId('table-card-1'));
    expect(onClick).toHaveBeenCalledWith(1);
  });

  it('주문이 없으면 "주문 없음"을 표시한다', () => {
    const emptyTable: TableSummary = {
      ...mockTable,
      total_amount: 0,
      recent_orders: [],
      has_new_order: false,
    };
    render(<TableCard table={emptyTable} onClick={jest.fn()} />);
    expect(screen.getByText('주문 없음')).toBeInTheDocument();
  });
});
