import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ApiError } from './shared/api/client';
import { AuthProvider } from './shared/auth/AuthContext';
import { App } from './App';
import { I18nBoundary } from './shared/i18n/I18nBoundary';
import './styles/global.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying a 403/404 never helps; only retry network or server failures.
      retry: (failureCount, error) =>
        failureCount < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      refetchOnWindowFocus: false,
    },
  },
});

const root = document.getElementById('root');
if (!root) {
  throw new Error('index.html must contain <div id="root">');
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <I18nBoundary>
          <App />
        </I18nBoundary>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
