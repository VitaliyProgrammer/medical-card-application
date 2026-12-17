// The chosen interface language lives outside React, so plain helpers (date formatting, the API
// client's Accept-Language header) can read it too. React subscribes via useSyncExternalStore.
export type Language = 'uk' | 'en';

const STORAGE_KEY = 'language';
const listeners = new Set<() => void>();

function detectLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'uk' || saved === 'en') return saved;
  // A Ukrainian product: English only when the browser itself asks for it.
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'uk';
}

let current: Language = detectLanguage();
document.documentElement.lang = current;

export function getLanguage(): Language {
  return current;
}

export function setLanguage(language: Language): void {
  if (language === current) return;
  current = language;
  localStorage.setItem(STORAGE_KEY, language);
  document.documentElement.lang = language;
  listeners.forEach((listener) => listener());
}

export function subscribeToLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
