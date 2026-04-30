'use client';

import React, { memo } from 'react';
import { Card, CardContent, CardActionArea, Typography, Badge, Box, Chip } from '@mui/material';
import { TableSummary, OrderStatus } from '@/types';

interface TableCardProps {
  table: TableSummary;
  onClick: (tableId: number) => void;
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

function TableCard({ table, onClick }: TableCardProps) {
  return (
    <Card
      sx={{
        border: table.has_new_order ? '2px solid' : undefined,
        borderColor: table.has_new_order ? 'warning.main' : undefined,
        animation: table.has_new_order ? 'pulse 2s infinite' : undefined,
        '@keyframes pulse': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.8 },
        },
      }}
    >
      <CardActionArea data-testid={`table-card-${table.table_number}`} onClick={() => onClick(table.id)}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="h6" component="h2">
              테이블 {table.table_number}
            </Typography>
            {table.has_new_order && (
              <Badge badgeContent="NEW" color="warning">
                <span />
              </Badge>
            )}
          </Box>

          <Typography variant="h5" color="primary" gutterBottom>
            ₩{table.total_amount.toLocaleString()}
          </Typography>

          {table.recent_orders.length > 0 ? (
            <Box>
              {table.recent_orders.map((order) => (
                <Box
                  key={order.id}
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  py={0.5}
                >
                  <Typography variant="body2" color="text.secondary">
                    {order.order_number}
                  </Typography>
                  <Chip
                    label={statusLabels[order.status]}
                    color={statusColors[order.status]}
                    size="small"
                  />
                </Box>
              ))}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              주문 없음
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default memo(TableCard);
