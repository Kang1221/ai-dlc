'use client';

import React from 'react';
import { ButtonGroup, Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { OrderStatus } from '@/types';

interface OrderStatusButtonProps {
  currentStatus: OrderStatus;
  onStatusChange: (newStatus: OrderStatus) => void;
}

const statusFlow: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.ACCEPTED,
  OrderStatus.PREPARING,
  OrderStatus.COMPLETED,
];

const statusLabels: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: '대기중',
  [OrderStatus.ACCEPTED]: '접수',
  [OrderStatus.PREPARING]: '준비중',
  [OrderStatus.COMPLETED]: '완료',
};

export default function OrderStatusButton({
  currentStatus,
  onStatusChange,
}: OrderStatusButtonProps) {
  const currentIdx = statusFlow.indexOf(currentStatus);
  const canForward = currentIdx < statusFlow.length - 1;
  const canBackward = currentIdx > 0;

  const nextStatus = canForward ? statusFlow[currentIdx + 1] : null;
  const prevStatus = canBackward ? statusFlow[currentIdx - 1] : null;

  return (
    <ButtonGroup variant="outlined" size="small">
      {canBackward && prevStatus && (
        <Button
          onClick={() => onStatusChange(prevStatus)}
          startIcon={<ArrowBackIcon />}
          color="secondary"
          data-testid="order-status-button-backward"
        >
          {statusLabels[prevStatus]}
        </Button>
      )}
      {canForward && nextStatus && (
        <Button
          onClick={() => onStatusChange(nextStatus)}
          endIcon={<ArrowForwardIcon />}
          color="primary"
          variant="contained"
          data-testid="order-status-button-forward"
        >
          {statusLabels[nextStatus]}
        </Button>
      )}
    </ButtonGroup>
  );
}
