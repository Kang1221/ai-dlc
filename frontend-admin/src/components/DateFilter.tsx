'use client';

import React from 'react';
import { Box, TextField } from '@mui/material';

interface DateFilterProps {
  dateFrom: string;
  dateTo: string;
  onChange: (from: string, to: string) => void;
}

export default function DateFilter({ dateFrom, dateTo, onChange }: DateFilterProps) {
  return (
    <Box display="flex" gap={2} data-testid="date-filter">
      <TextField
        label="시작일"
        type="date"
        value={dateFrom}
        onChange={(e) => onChange(e.target.value, dateTo)}
        InputLabelProps={{ shrink: true }}
        size="small"
        inputProps={{ 'data-testid': 'date-filter-from' }}
      />
      <TextField
        label="종료일"
        type="date"
        value={dateTo}
        onChange={(e) => onChange(dateFrom, e.target.value)}
        InputLabelProps={{ shrink: true }}
        size="small"
        inputProps={{ 'data-testid': 'date-filter-to' }}
      />
    </Box>
  );
}
