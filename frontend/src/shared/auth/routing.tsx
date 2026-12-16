import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import type { UserRole } from '../api/types';
import { homeByRole } from './homeByRole';
import { Loader } from '../ui/States';
import { useAuth } from './useAuth';

/** Lets only signed-in users with the given role through; the backend still checks every request. */
export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <Loader />;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (user.role !== role) {
    return <Navigate to={homeByRole[user.role]} replace />;
  }
  return children;
}

/** Login/registration pages: a signed-in user goes straight to their cabinet. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  if (status === 'loading') {
    return <Loader />;
  }
  if (user) {
    return <Navigate to={homeByRole[user.role]} replace />;
  }
  return children;
}
