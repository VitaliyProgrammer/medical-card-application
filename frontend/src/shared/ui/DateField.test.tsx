import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateField } from './DateField';

describe('DateField', () => {
  it('shows the date in Ukrainian and returns the picked day as YYYY-MM-DD', async () => {
    const onChange = vi.fn();
    render(<DateField label="Дата народження" value="1990-03-12" max={new Date(2026, 11, 17)} onChange={onChange} />);

    const trigger = screen.getByLabelText('Дата народження');
    expect(trigger).toHaveTextContent('12 березня 1990');

    await userEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Дата народження' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Березень' })).toBeInTheDocument();

    await userEvent.click(screen.getByText('15', { selector: 'button' }));
    expect(onChange).toHaveBeenCalledWith('1990-03-15');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape without changing the value', async () => {
    const onChange = vi.fn();
    render(<DateField label="Діагностовано" value="" onChange={onChange} />);

    await userEvent.click(screen.getByLabelText('Діагностовано'));
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
