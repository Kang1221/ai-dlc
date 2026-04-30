import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorBoundary from '@/components/ErrorBoundary';

function ThrowError() {
  throw new Error('Test error');
}

function NormalChild() {
  return <div data-testid="normal-child">정상 컴포넌트</div>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('에러가 없으면 children을 렌더링한다', () => {
    render(
      <ErrorBoundary>
        <NormalChild />
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('normal-child')).toBeInTheDocument();
  });

  it('에러 발생 시 fallback UI를 표시한다', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('error-boundary-fallback')).toBeInTheDocument();
    expect(screen.getByText('문제가 발생했습니다')).toBeInTheDocument();
  });

  it('새로고침 버튼이 존재한다', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('error-boundary-refresh-button')).toBeInTheDocument();
  });
});
