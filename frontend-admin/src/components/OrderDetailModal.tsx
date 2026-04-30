'use client';

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Box,
} from '@mui/material';
import { Order, OrderStatus } from '@/types';
import OrderStatusButton from './OrderStatusButton';

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
  onStatusChange: (orderId: number, status: OrderStatus) => void;
}

const statusColors: Record<OrderStatus, 'default' | 'primary' | 'warning' | 'success'> = {
  [OrderStatus.PENDING]: 'default',
  [OrderStatus.ACCEPTED]: 'primary',
  [OrderStatus.PREPARING]: 'warning',
  [OrderStatus.COMPLETED]: 'success',
};

const statusLabels: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: '대기중',
  [OrderStatus.ACCEPTED]: '접수',
  [OrderStatus.PREPARING]: '준비중',
  [OrderStatus.COMPLETED]: '완료',
};

export default function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
}: OrderDetailModalProps) {
  if (!order) return null;

  return (
    <Dialog
      open={!!order}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      data-testid="order-detail-modal"
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">주문 상세</Typography>
          <Chip
            label={statusLabels[order.status]}
            color={statusColors[order.status]}
          />
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box mb={2}>
          <Typography variant="body2" color="text.secondary">
            주문번호: {order.order_number}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            주문시각: {new Date(order.created_at).toLocaleString('ko-KR')}
          </Typography>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>메뉴</TableCell>
                <TableCell align="right">수량</TableCell>
                <TableCell align="right">단가</TableCell>
                <TableCell align="right">소계</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.menu_name}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                  <TableCell align="right">
                    ₩{item.unit_price.toLocaleString()}
                  </TableCell>
                  <TableCell align="right">
                    ₩{item.subtotal.toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3}>
                  <Typography variant="subtitle2">총 금액</Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="subtitle2" color="primary">
                    ₩{order.total_amount.toLocaleString()}
                  </Typography>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>
            상태 변경
          </Typography>
          <OrderStatusButton
            currentStatus={order.status}
            onStatusChange={(status) => onStatusChange(order.id, status)}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} data-testid="order-detail-close">
          닫기
        </Button>
      </DialogActions>
    </Dialog>
  );
}
