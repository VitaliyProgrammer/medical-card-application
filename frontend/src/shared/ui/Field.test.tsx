import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { PasswordField } from './Field';

function Harness() {
  const [revealed, setRevealed] = useState(false);
  return (
    <PasswordField
      label="Пароль"
      name="new-password"
      autoComplete="new-password"
      revealed={revealed}
      onToggleReveal={() => setRevealed((shown) => !shown)}
    />
  );
}

describe('PasswordField', () => {
  it('is a real password input the browser can save, and can be shown on demand', async () => {
    render(<Harness />);
    const input = screen.getByLabelText('Пароль');
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocomplete', 'new-password');

    await userEvent.click(screen.getByRole('button', { name: 'Показати пароль' }));
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.click(screen.getByRole('button', { name: 'Приховати пароль' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});
