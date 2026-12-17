import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom reports an English browser; the tests check the default Ukrainian interface.
// This runs before the test file imports the app, i.e. before the language is detected.
localStorage.setItem('language', 'uk');

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});
