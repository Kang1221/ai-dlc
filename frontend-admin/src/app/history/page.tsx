'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Select, MenuItem, FormControl,
  InputLabel, CircularProgress, Alert, Chip,
} from '@mui/material';
import { OrderHistory, OrderStatus } from '@/types';
import { apiClient, getApiErrorMessage } from '@/lib/api-client';
import { useOrders } from '@/contexts/OrderContext';
import DateFilter from '@/components/DateFilter';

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

export default function OrderHistoryPage() {
  const { tables } = useOrders();
  const [history, setHistory] = useState<OrderHistory[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');

      if (selectedTable === 'ALL') {
        // 전체 테이블 이력 조회 (각 테이블별로 조회 후 합침)
        const allHistory: OrderHistory[] = [];
        for (const table of tables) {
          try {
            const data = await apiClient.get<OrderHistory[]>(
              `/api/admin/tables/${table.id}/history?from=${dateFrom}&to=${dateTo}`,
            );
            allHistory.push(...data);
          } catch {
            // 개별 테이블 실패 시 무시
          }
        }
        setHistory(allHistory);
      } else {
        const data = await apiClient.get<OrderHistory[]>(
          `/api/admin/tables/${selectedTable}/history?from=${dateFrom}&to=${dateTo}`,
        );
        setHistory(data);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [selectedTable, dateFrom, dateTo, tables]);

  useEffect(() => {
    if (tables.length > 0) {
      loadHistory();
    }
  }, [loadHistory, tables.length]);

  return (
    <Box>
      <Typography variant="h4" component="h1" mb={3}>
        과거 주문 내역
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box display="flex" gap={2} mb={3} flexWrap="wrap" alignItems="center">
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>테이블</InputLabel>
          <Select
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            label="테이블"
            size="small"
            data-testid="history-table-filter"
          >
            <MenuItem value="ALL">전체 테이블</MenuItem>
            {tables.map((t) => (
              <MenuItem key={t.id} value={String(t.id)}>
                테이블 {t.table_number}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <DateFilter
          dateFrom={dateFrom}
          dateTo={dateTo}
          onChange={(from, to) => {
            setDateFrom(from);
            setDateTo(to);
          }}
        />
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : history.length === 0 ? (
        <Typography color="text.secondary" textAlign="center" py={4}>
          과거 주문 내역이 없습니다
        </Typography>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>주문번호</TableCell>
                <TableCell>주문시각</TableCell>
                <TableCell>이용완료</TableCell>
                <TableCell>메뉴</TableCell>
                <TableCell align="right">금액</TableCell>
                <TableCell>상태</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((item) => (
                <TableRow key={item.id} data-testid={`history-row-${item.id}`}>
                  <TableCell>{item.order_number}</TableCell>
                  <TableCell>
                    {new Date(item.ordered_at).toLocaleString('ko-KR')}
                  </TableCell>
                  <TableCell>
                    {new Date(item.completed_at).toLocaleString('ko-KR')}
                  </TableCell>
                  <TableCell>
                    {item.items
                      .map((i) => `${i.menu_name} x${i.quantity}`)
                      .join(', ')}
                  </TableCell>
                  <TableCell align="right">
                    ₩{item.total_amount.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={statusLabels[item.status]}
                      color={statusColors[item.status]}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
