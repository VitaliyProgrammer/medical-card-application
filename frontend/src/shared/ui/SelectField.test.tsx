import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectField } from './SelectField';

const OPTIONS = [
  { value: 'MILD', label: 'легка' },
  { value: 'MODERATE', label: 'помірна' },
  { value: 'SEVERE', label: 'важка' },
] as const;

describe('SelectField', () => {
  it('opens a styled list and picks an option with the mouse', async () => {
    const onChange = vi.fn();
    render(<SelectField label="Тяжкість" value="MODERATE" options={OPTIONS} onChange={onChange} />);

    const trigger = screen.getByRole('combobox', { name: 'Тяжкість' });
    expect(trigger).toHaveTextContent('помірна');

    await userEvent.click(trigger);
    expect(screen.getByRole('option', { name: 'помірна' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(screen.getByRole('option', { name: 'важка' }));
    expect(onChange).toHaveBeenCalledWith('SEVERE');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('works from the keyboard: arrows move, Enter picks, Escape closes', async () => {
    const onChange = vi.fn();
    render(<SelectField label="Тяжкість" value="MILD" options={OPTIONS} onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Тяжкість' });
    trigger.focus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('MODERATE');
    expect(trigger).toHaveFocus();

    await userEvent.keyboard('{Enter}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
