import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}

/** For pages behind <RequireRole>: the user is guaranteed to be signed in there. */
export function useCurrentUser() {
  const { user } = useAuth();
  if (!user) {
    throw new Error('useCurrentUser must be used inside <RequireRole>');
  }
  return user;
}
