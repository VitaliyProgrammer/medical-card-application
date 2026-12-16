// Same rules as the backend (@Size(8..64) + @Pattern in UserRegistrationRequestDto),
// so the user sees the problem before a round trip. The backend still re-checks.
export function passwordProblem(password: string): string | null {
  if (password.length < 8 || password.length > 64) return 'Від 8 до 64 символів';
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) return 'Потрібні великі й малі латинські літери';
  if (!/\d/.test(password)) return 'Потрібна хоча б одна цифра';
  if (!/[^a-zA-Z0-9\s]/.test(password)) return 'Потрібен спецсимвол, наприклад ! або #';
  return null;
}
