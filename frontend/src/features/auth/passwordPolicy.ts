import { messages } from '../../shared/i18n';

// Same rules as the backend (@Size(8..64) + @Pattern in UserRegistrationRequestDto),
// so the user sees the problem before a round trip. The backend still re-checks.
export function passwordProblem(password: string): string | null {
  const t = messages().password;
  if (password.length < 8 || password.length > 64) return t.length;
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) return t.letters;
  if (!/\d/.test(password)) return t.digit;
  if (!/[^a-zA-Z0-9\s]/.test(password)) return t.special;
  return null;
}
