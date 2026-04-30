import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from '@/components/ConfirmDialog';

describe('ConfirmDialog', () => {
  const defaultProps = {
    open: true,
    title: '삭제 확인',
    message: '이 항목을 삭제하시겠습니까?',
    onConfirm: jest.fn(),
    onCancel: jest.fn(),
  };

  it('열린 상태에서 제목과 메시지를 표시한다', () => {
    render(<ConfirmDialog {...defaultProps} />);
    expect(screen.getByText('삭제 확인')).toBeInTheDocument();
    expect(screen.getByText('이 항목을 삭제하시겠습니까?')).toBeInTheDocument();
  });

  it('확인 버튼 클릭 시 onConfirm이 호출된다', async () => {
    const user = userEvent.setup();
    render(<ConfirmDialog {...defaultProps} />);
    await user.click(screen.getByTestId('confirm-dialog-confirm'));
    expect(defaultProps.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('취소 버튼 클릭 시 onCancel이 호출된다', async () => {
    const user = userEvent.setup();
    render(<ConfirmDialog {...defaultProps} />);
    await user.click(screen.getByTestId('confirm-dialog-cancel'));
    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('닫힌 상태에서는 표시되지 않는다', () => {
    render(<ConfirmDialog {...defaultProps} open={false} />);
    expect(screen.queryByText('삭제 확인')).not.toBeInTheDocument();
  });

  it('커스텀 버튼 라벨을 표시한다', () => {
    render(
      <ConfirmDialog
        {...defaultProps}
        confirmLabel="삭제"
        cancelLabel="돌아가기"
      />,
    );
    expect(screen.getByText('삭제')).toBeInTheDocument();
    expect(screen.getByText('돌아가기')).toBeInTheDocument();
  });
});
