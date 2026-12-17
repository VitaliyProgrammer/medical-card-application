import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { PasswordField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';
import { passwordProblem } from './passwordPolicy';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (!token.trim() || passwordProblem(password) || password !== confirm) return;
    setError(null);
    setSubmitting(true);
    try {
      await authApi.resetPassword(token.trim(), password, confirm);
      setDone(true);
    } catch (caught) {
      setError(errorMessage(caught, { 401: 'Код недійсний або застарів. Запросіть новий.' }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Новий пароль" subtitle="вставте код із листа та придумайте пароль">
      {done ? (
        <div className={styles.form}>
          <Alert tone="success">Пароль змінено. Тепер можна увійти з новим паролем.</Alert>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && <Alert>{error}</Alert>}
          <TextField
            label="Код з листа"
            autoComplete="one-time-code"
            value={token}
            error={touched && !token.trim() ? 'Вставте код із листа' : undefined}
            onChange={(event) => setToken(event.target.value)}
          />
          <PasswordField
            label="Новий пароль"
            name="new-password"
            autoComplete="new-password"
            revealed={showPasswords}
            onToggleReveal={() => setShowPasswords((shown) => !shown)}
            value={password}
            error={touched ? (passwordProblem(password) ?? undefined) : undefined}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordField
            label="Повторіть пароль"
            name="confirm-password"
            autoComplete="new-password"
            revealed={showPasswords}
            onToggleReveal={() => setShowPasswords((shown) => !shown)}
            value={confirm}
            error={touched && confirm !== password ? 'Паролі не збігаються' : undefined}
            onChange={(event) => setConfirm(event.target.value)}
          />
          <Button type="submit" size="lg" fullWidth loading={submitting}>
            Зберегти пароль
          </Button>
        </form>
      )}
      <p className={styles.bottom}>
        <Link to="/login" className={styles.link}>
          ← До входу
        </Link>
      </p>
    </AuthLayout>
  );
}
