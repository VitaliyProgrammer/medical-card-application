import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../../shared/auth/useAuth';
import { homeByRole } from '../../shared/auth/homeByRole';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { offerToSaveCredentials } from '../../shared/lib/credentials';
import { PasswordField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';
import { passwordProblem } from './passwordPolicy';

type Role = 'PATIENT' | 'DOCTOR';

export function RegisterPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [role, setRole] = useState<Role>(params.get('role') === 'DOCTOR' ? 'DOCTOR' : 'PATIENT');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const passwordError = touched ? passwordProblem(password) : null;
  const repeatError = touched && repeatPassword !== password ? 'Паролі не збігаються' : null;

  async function suggestPassword() {
    try {
      const { password: suggestion } = await authApi.passwordSuggestion();
      setPassword(suggestion);
      setRepeatPassword(suggestion);
      // Show what was generated: the user should see it before the browser saves it.
      setShowPasswords(true);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (passwordProblem(password) || repeatPassword !== password || !fullName.trim()) return;

    setError(null);
    setDetails([]);
    setSubmitting(true);
    try {
      await authApi.register({ email: email.trim(), password, repeatPassword, fullName: fullName.trim(), role });
      const user = await login(email.trim(), password, true);
      offerToSaveCredentials(email.trim(), password, fullName.trim());
      navigate(homeByRole[user.role], { replace: true });
    } catch (caught) {
      setError(errorMessage(caught, { 409: 'Не вдалося зареєструватись з цією поштою' }));
      setDetails(errorDetails(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Реєстрація" subtitle="створіть кабінет за хвилину">
      <div className={styles.tabs} role="tablist" aria-label="Тип акаунту">
        {(['PATIENT', 'DOCTOR'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={role === value}
            className={`${styles.tab} ${role === value ? styles.tabActive : ''}`}
            onClick={() => setRole(value)}
          >
            {value === 'PATIENT' ? 'Я пацієнт' : 'Я лікар'}
          </button>
        ))}
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert>
            {error}
            {details.length > 0 && (
              <ul>
                {details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}
        <TextField
          label="Імʼя та прізвище"
          name="name"
          autoComplete="name"
          required
          value={fullName}
          error={touched && !fullName.trim() ? 'Вкажіть імʼя' : undefined}
          onChange={(event) => setFullName(event.target.value)}
        />
        <TextField
          label="Електронна пошта"
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          label="Пароль"
          name="new-password"
          autoComplete="new-password"
          revealed={showPasswords}
          onToggleReveal={() => setShowPasswords((shown) => !shown)}
          value={password}
          error={passwordError ?? undefined}
          hint="8–64 символи: великі й малі літери, цифра, спецсимвол"
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className={styles.passwordRow}>
          <button type="button" className={styles.link} onClick={suggestPassword}>
            Згенерувати надійний пароль
          </button>
        </div>
        <PasswordField
          label="Повторіть пароль"
          name="confirm-password"
          autoComplete="new-password"
          revealed={showPasswords}
          onToggleReveal={() => setShowPasswords((shown) => !shown)}
          value={repeatPassword}
          error={repeatError ?? undefined}
          onChange={(event) => setRepeatPassword(event.target.value)}
        />
        <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!email}>
          Створити акаунт
        </Button>
      </form>

      <p className={styles.bottom}>
        Вже маєте акаунт?{' '}
        <Link to="/login" className={styles.link}>
          Увійти
        </Link>
      </p>
    </AuthLayout>
  );
}
