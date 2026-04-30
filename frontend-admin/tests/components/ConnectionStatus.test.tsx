import React from 'react';
import { render, screen } from '@testing-library/react';
import ConnectionStatus from '@/components/ConnectionStatus';

describe('ConnectionStatus', () => {
  it('연결 상태에서 "실시간 연결됨"을 표시한다', () => {
    render(<ConnectionStatus isConnected={true} />);
    expect(screen.getByTestId('connection-status')).toHaveTextContent('실시간 연결됨');
  });

  it('연결 끊김 상태에서 "연결 끊김"을 표시한다', () => {
    render(<ConnectionStatus isConnected={false} />);
    expect(screen.getByTestId('connection-status')).toHaveTextContent('연결 끊김');
  });

  it('재연결 중일 때 재연결 횟수를 표시한다', () => {
    render(<ConnectionStatus isConnected={false} reconnectCount={3} />);
    expect(screen.getByTestId('connection-status')).toHaveTextContent('재연결 중... (3/5)');
  });

  it('재연결 실패 시 새로고침 안내를 표시한다', () => {
    render(<ConnectionStatus isConnected={false} reconnectCount={6} />);
    expect(screen.getByTestId('connection-status')).toHaveTextContent('페이지를 새로고침해 주세요');
  });
});
