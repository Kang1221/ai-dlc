'use client';

import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';

interface ConnectionStatusProps {
  isConnected: boolean;
  reconnectCount?: number;
}

export default function ConnectionStatus({
  isConnected,
  reconnectCount = 0,
}: ConnectionStatusProps) {
  const getLabel = (): string => {
    if (isConnected) return '실시간 연결됨';
    if (reconnectCount > 5) return '페이지를 새로고침해 주세요';
    if (reconnectCount > 0) return `재연결 중... (${reconnectCount}/5)`;
    return '연결 끊김';
  };

  const getTooltip = (): string => {
    if (isConnected) return 'SSE 실시간 연결이 활성화되어 있습니다';
    if (reconnectCount > 5) return '자동 재연결에 실패했습니다. 페이지를 새로고침해 주세요';
    return 'SSE 연결이 끊어졌습니다. 자동 재연결을 시도합니다';
  };

  return (
    <Tooltip title={getTooltip()}>
      <Chip
        icon={isConnected ? <WifiIcon /> : <WifiOffIcon />}
        label={getLabel()}
        color={isConnected ? 'success' : 'error'}
        size="small"
        variant="outlined"
        data-testid="connection-status"
      />
    </Tooltip>
  );
}
