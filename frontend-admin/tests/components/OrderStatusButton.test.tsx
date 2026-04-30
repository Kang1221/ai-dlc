import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrderStatusButton from '@/components/OrderStatusButton';
import { OrderStatus } from '@/types';

describe('OrderStatusButton', () => {
  it('PENDING 상태에서 순방향 버튼만 표시한다', () => {
    render(
      <OrderStatusButton
        currentStatus={OrderStatus.PENDING}
        onStatusChange={jest.fn()}
      />,
    );
    expect(screen.getByTestId('order-status-button-forward')).toBeInTheDocument();
    expect(screen.queryByTestId('order-status-button-backward')).not.toBeInTheDocument();
  });

  it('ACCEPTED 상태에서 양방향 버튼을 표시한다', () => {
    render(
      <OrderStatusButton
        currentStatus={OrderStatus.ACCEPTED}
        onStatusChange={jest.fn()}
      />,
    );
    expect(screen.getByTestId('order-status-button-forward')).toBeInTheDocument();
    expect(screen.getByTestId('order-status-button-backward')).toBeInTheDocument();
  });

  it('COMPLETED 상태에서 역방향 버튼만 표시한다', () => {
    render(
      <OrderStatusButton
        currentStatus={OrderStatus.COMPLETED}
        onStatusChange={jest.fn()}
      />,
    );
    expect(screen.queryByTestId('order-status-button-forward')).not.toBeInTheDocument();
    expect(screen.getByTestId('order-status-button-backward')).toBeInTheDocument();
  });

  it('순방향 버튼 클릭 시 다음 상태로 변경된다', async () => {
    const user = userEvent.setup();
    const onStatusChange = jest.fn();
    render(
      <OrderStatusButton
        currentStatus={OrderStatus.PENDING}
        onStatusChange={onStatusChange}
      />,
    );
    await user.click(screen.getByTestId('order-status-button-forward'));
    expect(onStatusChange).toHaveBeenCalledWith(OrderStatus.ACCEPTED);
  });

  it('역방향 버튼 클릭 시 이전 상태로 변경된다', async () => {
    const user = userEvent.setup();
    const onStatusChange = jest.fn();
    render(
      <OrderStatusButton
        currentStatus={OrderStatus.ACCEPTED}
        onStatusChange={onStatusChange}
      />,
    );
    await user.click(screen.getByTestId('order-status-button-backward'));
    expect(onStatusChange).toHaveBeenCalledWith(OrderStatus.PENDING);
  });
});
