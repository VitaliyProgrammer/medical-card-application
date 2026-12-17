import { tokenStore } from './tokenStore';
import { getLanguage } from '../i18n/language';
import type { LoginResponse } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(status: number, details: string[]) {
    super(details[0] ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type SessionListener = () => void;
const sessionExpiredListeners = new Set<SessionListener>();

/** AuthContext subscribes here to log the user out when the refresh token is no longer valid. */
export function onSessionExpired(listener: SessionListener): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}

// Single-flight refresh: the backend rotates refresh tokens, so each one works exactly once.
// If three requests get 401 at the same time, they must share ONE refresh call; three
// parallel calls would burn the token on the first and log the user out on the other two.
let refreshInFlight: Promise<string | null> | null = null;

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function doRefresh(): Promise<string | null> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) {
    return null;
  }
  const response = await fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) {
    tokenStore.clear();
    return null;
  }
  const tokens = (await response.json()) as LoginResponse;
  tokenStore.save(tokens.token, tokens.refreshToken);
  return tokens.token;
}

function withAuth(init: RequestInit, token: string | null): RequestInit {
  const headers = new Headers(init.headers);
  // Validation messages come back in the interface language (Spring picks ValidationMessages_<lang>).
  headers.set('Accept-Language', getLanguage());
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return { ...init, headers };
}

/** fetch() that adds the access token and, on 401, refreshes it once and retries. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(path, withAuth(init, tokenStore.getAccessToken()));
  if (response.status !== 401 || !tokenStore.getRefreshToken()) {
    return ensureOk(response);
  }

  const newToken = await refreshAccessToken();
  if (!newToken) {
    sessionExpiredListeners.forEach((listener) => listener());
    return ensureOk(response);
  }
  return ensureOk(await fetch(path, withAuth(init, newToken)));
}

async function ensureOk(response: Response): Promise<Response> {
  if (response.ok) {
    return response;
  }
  throw new ApiError(response.status, await readErrorDetails(response));
}

// The backend answers with {"error": "..."} or {"error": ["field: message", ...]} from
// GlobalExceptionHandler, and with Spring's default {"message": "..."} from the security filters.
async function readErrorDetails(response: Response): Promise<string[]> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === 'object') {
      const { error, message } = body as { error?: unknown; message?: unknown };
      if (Array.isArray(error)) return error.map(String);
      if (typeof error === 'string' && error) return [error];
      if (typeof message === 'string' && message) return [message];
    }
  } catch {
    // Not JSON (e.g. an nginx error page): fall through to an empty list.
  }
  return [];
}

export async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');
  const response = await apiFetch(path, { ...init, headers });
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => apiJson<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiJson<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    }),
  put: <T>(path: string, body: unknown) =>
    apiJson<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => apiJson<void>(path, { method: 'DELETE' }),
};

export interface DownloadedFile {
  blob: Blob;
  fileName: string;
}

/** Downloads a protected file (PDF export, documents) as a Blob, with the token attached. */
export async function apiDownload(path: string, fallbackName: string): Promise<DownloadedFile> {
  const response = await apiFetch(path);
  return {
    blob: await response.blob(),
    fileName: parseFileName(response.headers.get('Content-Disposition')) ?? fallbackName,
  };
}

export function parseFileName(contentDisposition: string | null): string | null {
  if (!contentDisposition) return null;
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition);
  if (encoded?.[1]) {
    return decodeURIComponent(encoded[1]);
  }
  const plain = /filename="?([^";]+)"?/i.exec(contentDisposition);
  return plain?.[1] ?? null;
}
