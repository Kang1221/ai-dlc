import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MenuForm from '@/components/MenuForm';

jest.mock('@/components/ImageUploader', () => {
  return function MockImageUploader() {
    return <div data-testid="image-uploader">Mock ImageUploader</div>;
  };
});

describe('MenuForm', () => {
  const defaultProps = {
    onSubmit: jest.fn(),
    onCancel: jest.fn(),
  };

  it('빈 폼이 렌더링된다', () => {
    render(<MenuForm {...defaultProps} />);
    expect(screen.getByTestId('menu-form-name')).toBeInTheDocument();
    expect(screen.getByTestId('menu-form-price')).toBeInTheDocument();
    expect(screen.getByTestId('menu-form-submit')).toBeInTheDocument();
  });

  it('필수 필드 미입력 시 에러를 표시한다', async () => {
    const { fireEvent } = await import('@testing-library/react');
    render(<MenuForm {...defaultProps} />);
    fireEvent.submit(screen.getByTestId('menu-form'));
    expect(screen.getByText('메뉴명을 입력해 주세요')).toBeInTheDocument();
    expect(screen.getByText('가격을 입력해 주세요')).toBeInTheDocument();
  });

  it('취소 버튼 클릭 시 onCancel이 호출된다', async () => {
    const user = userEvent.setup();
    render(<MenuForm {...defaultProps} />);
    await user.click(screen.getByTestId('menu-form-cancel'));
    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('수정 모드에서 기존 데이터가 채워진다', () => {
    const menu = {
      id: 1, store_id: 1, name: '크루아상', price: 4500,
      description: '바삭한 크루아상', category: 'BREAD' as any,
      image_url: null, display_order: 1,
      created_at: '', updated_at: '',
    };
    render(<MenuForm {...defaultProps} menu={menu} />);
    expect(screen.getByTestId('menu-form-name')).toHaveValue('크루아상');
    expect(screen.getByTestId('menu-form-price')).toHaveValue(4500);
  });
});
