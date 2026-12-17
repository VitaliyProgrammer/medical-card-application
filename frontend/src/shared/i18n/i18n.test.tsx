import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ApiError } from '../api/client';
import { errorMessage } from '../lib/errors';
import { formatAge } from '../lib/format';
import { LanguageSwitch } from '../ui/LanguageSwitch';
import { I18nBoundary } from './I18nBoundary';
import { setLanguage, useT } from './index';
import { getLanguage } from './language';

function Greeting() {
  const t = useT();
  return <h1>{t.auth.login.title}</h1>;
}

describe('i18n', () => {
  afterEach(() => setLanguage('uk'));

  it('switches every text, plural and error message to English and back', async () => {
    render(
      <I18nBoundary>
        <LanguageSwitch />
        <Greeting />
      </I18nBoundary>,
    );
    expect(screen.getByRole('heading')).toHaveTextContent('Вхід до кабінету');
    expect(formatAge(3)).toBe('3 роки');

    await userEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByRole('heading')).toHaveTextContent('Sign in');
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute('aria-pressed', 'true');
    expect(formatAge(1)).toBe('1 year');
    expect(formatAge(3)).toBe('3 years');
    expect(errorMessage(new ApiError(400, []))).toBe('Please check the entered data');
    expect(document.documentElement.lang).toBe('en');

    await userEvent.click(screen.getByRole('button', { name: 'УКР' }));
    expect(screen.getByRole('heading')).toHaveTextContent('Вхід до кабінету');
  });

  it('remembers the choice for the next visit', () => {
    setLanguage('en');
    expect(getLanguage()).toBe('en');
    expect(localStorage.getItem('language')).toBe('en');
  });
});
