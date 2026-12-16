// Access token lives only in memory: an XSS payload can't read it from storage, and it dies
// with the tab. The refresh token must survive a reload, so it goes to storage:
// localStorage when the user ticks "remember me", sessionStorage (cleared with the tab) otherwise.
const REFRESH_KEY = 'pulse.refreshToken';

let accessToken: string | null = null;

export const tokenStore = {
  getAccessToken: () => accessToken,

  getRefreshToken: (): string | null =>
    localStorage.getItem(REFRESH_KEY) ?? sessionStorage.getItem(REFRESH_KEY),

  save(access: string, refresh: string, remember?: boolean) {
    accessToken = access;
    // On a refresh we keep the storage the user originally chose.
    const persistent = remember ?? localStorage.getItem(REFRESH_KEY) !== null;
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    (persistent ? localStorage : sessionStorage).setItem(REFRESH_KEY, refresh);
  },

  clear() {
    accessToken = null;
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};
