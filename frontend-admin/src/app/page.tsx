'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Grid, Typography } from '@mui/material';
import { useOrders } from '@/contexts/OrderContext';
import { Order, OrderStatus } from '@/types';
import TableCard from '@/components/TableCard';
import OrderDetailModal from '@/components/OrderDetailModal';
import ConnectionStatus from '@/components/ConnectionStatus';

export default function DashboardPage() {
  const { tables, orders, isConnected, reconnectCount, updateOrderStatus } =
    useOrders();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const router = useRouter();

  const handleTableClick = useCallback(
    (tableId: number) => {
      router.push(`/tables/${tableId}`);
    },
    [router],
  );

  const handleOrderClick = useCallback(
    (orderId: number) => {
      const order = orders.find((o) => o.id === orderId);
      if (order) setSelectedOrder(order);
    },
    [orders],
  );

  const handleStatusChange = useCallback(
    async (orderId: number, status: OrderStatus) => {
      try {
        await updateOrderStatus(orderId, status);
        setSelectedOrder((prev) =>
          prev && prev.id === orderId ? { ...prev, status } : prev,
        );
      } catch (error) {
        console.error('Failed to update order status:', error);
      }
    },
    [updateOrderStatus],
  );

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Typography variant="h4" component="h1">
          주문 대시보드
        </Typography>
        <ConnectionStatus
          isConnected={isConnected}
          reconnectCount={reconnectCount}
        />
      </Box>

      <Grid container spacing={2}>
        {tables.map((table) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={table.id}>
            <TableCard table={table} onClick={handleTableClick} />
          </Grid>
        ))}
      </Grid>

      {tables.length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="body1" color="text.secondary">
            등록된 테이블이 없습니다
          </Typography>
        </Box>
      )}

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
      />
    </Box>
  );
}
