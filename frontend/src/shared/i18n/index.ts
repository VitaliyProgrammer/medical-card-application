import { useSyncExternalStore } from 'react';
import { en } from './en';
import { getLanguage, setLanguage, subscribeToLanguage, type Language } from './language';
import { uk, type Messages } from './uk';

export type { Language, Messages };
export { setLanguage };

const dictionaries: Record<Language, Messages> = { uk, en };

/** The texts of the current language, for code outside components (formatters, error helpers). */
export function messages(): Messages {
  return dictionaries[getLanguage()];
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribeToLanguage, getLanguage);
}

/** The texts of the current language; the component re-renders when the language changes. */
export function useT(): Messages {
  return dictionaries[useLanguage()];
}
