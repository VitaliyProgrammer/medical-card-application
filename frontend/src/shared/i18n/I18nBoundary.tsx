import type { ReactNode } from 'react';
import { useLanguage } from './index';

/**
 * Re-mounts the app when the language changes, so every text, date and number is rendered again,
 * including ones produced by plain helpers. Server data stays in the React Query cache.
 */
export function I18nBoundary({ children }: { children: ReactNode }) {
  const language = useLanguage();
  return <div key={language} style={{ display: 'contents' }}>{children}</div>;
}
