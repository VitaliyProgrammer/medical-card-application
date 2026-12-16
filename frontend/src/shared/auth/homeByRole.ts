import type { UserRole } from '../api/types';

export const homeByRole: Record<UserRole, string> = {
  PATIENT: '/patient',
  DOCTOR: '/doctor',
  ADMIN: '/admin',
};
