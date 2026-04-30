import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DateFilter from '@/components/DateFilter';

describe('DateFilter', () => {
  const defaultProps = {
    dateFrom: '2026-04-01',
    dateTo: '2026-04-30',
    onChange: jest.fn(),
  };

  it('시작일과 종료일 필드가 렌더링된다', () => {
    render(<DateFilter {...defaultProps} />);
    expect(screen.getByTestId('date-filter-from')).toHaveValue('2026-04-01');
    expect(screen.getByTestId('date-filter-to')).toHaveValue('2026-04-30');
  });

  it('시작일 변경 시 onChange가 호출된다', async () => {
    const user = userEvent.setup();
    render(<DateFilter {...defaultProps} />);
    const fromInput = screen.getByTestId('date-filter-from');
    await user.clear(fromInput);
    await user.type(fromInput, '2026-04-15');
    expect(defaultProps.onChange).toHaveBeenCalled();
  });
});
