'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box, Typography, Button, List, ListItem, ListItemText,
  Chip, IconButton, Alert, CircularProgress,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useOrders } from '@/contexts/OrderContext';
import { OrderStatus } from '@/types';
import OrderStatusButton from '@/components/OrderStatusButton';
import ConfirmDialog from '@/components/ConfirmDialog';
import { apiClient, getApiErrorMessage } from '@/lib/api-client';

export default function TableDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tableId = Number(params.id);
  const { orders, tables, updateOrderStatus, deleteOrder } = useOrders();

  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'endSession';
    orderId?: number;
  } | null>(null);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const table = useMemo(
    () => tables.find((t) => t.id === tableId),
    [tables, tableId],
  );

  const tableOrders = useMemo(
    () => orders.filter((o) => o.table_id === tableId),
    [orders, tableId],
  );

  const handleStatusChange = useCallback(
    async (orderId: number, status: OrderStatus) => {
      try {
        setError('');
        await updateOrderStatus(orderId, status);
      } catch (err) {
        setError(getApiErrorMessage(err));
      }
    },
    [updateOrderStatus],
  );

  const handleDeleteOrder = useCallback(async () => {
    if (!confirmAction || confirmAction.type !== 'delete' || !confirmAction.orderId) return;
    try {
      setIsProcessing(true);
      setError('');
      await deleteOrder(confirmAction.orderId);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsProcessing(false);
      setConfirmAction(null);
    }
  }, [confirmAction, deleteOrder]);

  const handleEndSession = useCallback(async () => {
    try {
      setIsProcessing(true);
      setError('');
      await apiClient.post(`/api/admin/tables/${tableId}/complete`);
      router.push('/');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsProcessing(false);
      setConfirmAction(null);
    }
  }, [tableId, router]);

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

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={2} mb={3}>
        <IconButton onClick={() => router.push('/')} aria-label="뒤로가기">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1">
          테이블 {table?.table_number || tableId} 상세
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">
          총 주문액: ₩{(table?.total_amount || 0).toLocaleString()}
        </Typography>
        <Button
          variant="contained"
          color="warning"
          onClick={() => setConfirmAction({ type: 'endSession' })}
          disabled={tableOrders.length === 0}
          data-testid="end-session-button"
        >
          이용 완료
        </Button>
      </Box>

      {tableOrders.length === 0 ? (
        <Typography color="text.secondary" textAlign="center" py={4}>
          활성 세션이 없습니다
        </Typography>
      ) : (
        <List>
          {tableOrders.map((order) => (
            <ListItem
              key={order.id}
              data-testid={`order-item-${order.id}`}
              divider
              secondaryAction={
                <IconButton
                  edge="end"
                  onClick={() => setConfirmAction({ type: 'delete', orderId: order.id })}
                  data-testid={`delete-order-${order.id}`}
                  aria-label="주문 삭제"
                >
                  <DeleteIcon />
                </IconButton>
              }
            >
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="subtitle1">{order.order_number}</Typography>
                    <Chip
                      label={statusLabels[order.status]}
                      color={statusColors[order.status]}
                      size="small"
                    />
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(order.created_at).toLocaleString('ko-KR')} · ₩{order.total_amount.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {order.items.map((i) => `${i.menu_name} x${i.quantity}`).join(', ')}
                    </Typography>
                    <Box mt={1}>
                      <OrderStatusButton
                        currentStatus={order.status}
                        onStatusChange={(status) => handleStatusChange(order.id, status)}
                      />
                    </Box>
                  </Box>
                }
              />
            </ListItem>
          ))}
        </List>
      )}

      <ConfirmDialog
        open={confirmAction?.type === 'delete'}
        title="주문 삭제"
        message="이 주문을 삭제하시겠습니까?"
        onConfirm={handleDeleteOrder}
        onCancel={() => setConfirmAction(null)}
        confirmLabel="삭제"
        confirmColor="error"
      />

      <ConfirmDialog
        open={confirmAction?.type === 'endSession'}
        title="이용 완료"
        message="이용 완료 처리하시겠습니까? 현재 세션의 모든 주문이 과거 이력으로 이동됩니다."
        onConfirm={handleEndSession}
        onCancel={() => setConfirmAction(null)}
        confirmLabel="이용 완료"
        confirmColor="warning"
      />
    </Box>
  );
}
