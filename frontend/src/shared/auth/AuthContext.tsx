import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi } from '../../features/auth/api';
import { onSessionExpired, refreshAccessToken } from '../api/client';
import { tokenStore } from '../api/tokenStore';
import type { CurrentUser } from '../api/types';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

export interface AuthContextValue {
  status: AuthStatus;
  user: CurrentUser | null;
  login: (email: string, password: string, remember: boolean) => Promise<CurrentUser>;
  logout: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const resetSession = useCallback(() => {
    tokenStore.clear();
    queryClient.clear(); // never show the previous user's cached medical data
    setUser(null);
    setStatus('anonymous');
  }, [queryClient]);

  // On page load the access token (memory only) is gone: restore it from the refresh token.
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      const token = tokenStore.getRefreshToken() ? await refreshAccessToken() : null;
      if (!token) {
        if (!cancelled) setStatus('anonymous');
        return;
      }
      try {
        const current = await authApi.currentUser();
        if (!cancelled) {
          setUser(current);
          setStatus('authenticated');
        }
      } catch {
        if (!cancelled) resetSession();
      }
    }
    void restore();
    return () => {
      cancelled = true;
    };
  }, [resetSession]);

  useEffect(() => onSessionExpired(resetSession), [resetSession]);

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const tokens = await authApi.login(email, password);
    tokenStore.save(tokens.token, tokens.refreshToken, remember);
    const current = await authApi.currentUser();
    setUser(current);
    setStatus('authenticated');
    return current;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.getRefreshToken();
    try {
      if (refreshToken) await authApi.logout(refreshToken); // revoke it on the server too
    } catch {
      // Logging out locally must work even when the server is unreachable.
    } finally {
      resetSession();
    }
  }, [resetSession]);

  const value = useMemo(() => ({ status, user, login, logout }), [status, user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
