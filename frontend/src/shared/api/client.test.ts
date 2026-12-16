import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, onSessionExpired, parseFileName } from './client';
import { tokenStore } from './tokenStore';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('api client', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    tokenStore.save('expired-access', 'refresh-1', true);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
    tokenStore.clear();
  });

  it('refreshes the token once for parallel 401s and retries every request', async () => {
    let refreshCalls = 0;
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url === '/api/auth/refresh') {
        refreshCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
        return json(200, { token: 'fresh-access', refreshToken: 'refresh-2' });
      }
      const auth = new Headers(init?.headers).get('Authorization');
      return auth === 'Bearer fresh-access' ? json(200, { url }) : json(401, { error: 'Expired' });
    });

    const results = await Promise.all([api.get('/api/a'), api.get('/api/b'), api.get('/api/c')]);

    expect(refreshCalls).toBe(1); // a rotated refresh token works only once
    expect(results).toEqual([{ url: '/api/a' }, { url: '/api/b' }, { url: '/api/c' }]);
    expect(tokenStore.getRefreshToken()).toBe('refresh-2');
  });

  it('notifies listeners and clears tokens when the refresh token is rejected', async () => {
    fetchMock.mockImplementation(async (input) =>
      String(input) === '/api/auth/refresh' ? json(401, { error: 'Invalid refresh token' }) : json(401, {}),
    );
    const listener = vi.fn();
    const unsubscribe = onSessionExpired(listener);

    await expect(api.get('/api/patients/me')).rejects.toMatchObject({ status: 401 });

    expect(listener).toHaveBeenCalledOnce();
    expect(tokenStore.getRefreshToken()).toBeNull();
    unsubscribe();
  });

  it('exposes validation messages from the backend error body', async () => {
    fetchMock.mockResolvedValue(json(400, { error: ['heartRate: Heart rate must be at most 250'] }));

    const error = await api.post('/api/patients/1/visits', {}).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).details).toEqual(['heartRate: Heart rate must be at most 250']);
  });
});

describe('parseFileName', () => {
  it('prefers the UTF-8 file name', () => {
    expect(parseFileName("attachment; filename=\"a.pdf\"; filename*=UTF-8''%D0%90%D0%BD%D0%B0%D0%BB%D1%96%D0%B7.pdf")).toBe(
      'Аналіз.pdf',
    );
  });

  it('falls back to the plain file name', () => {
    expect(parseFileName('attachment; filename="medical-card.pdf"')).toBe('medical-card.pdf');
    expect(parseFileName(null)).toBeNull();
  });
});
