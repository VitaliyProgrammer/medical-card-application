import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { useT } from '../../shared/i18n';
import { PasswordField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';
import { passwordProblem } from './passwordPolicy';

export function ResetPasswordPage() {
  const t = useT();
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Same generator as on sign-up: the backend suggests a password that passes its own policy.
  async function suggestPassword() {
    try {
      const { password: suggestion } = await authApi.passwordSuggestion();
      setPassword(suggestion);
      setConfirm(suggestion);
      setShowPasswords(true);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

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
      setError(errorMessage(caught, { 401: t.auth.reset.invalidCode }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title={t.auth.reset.title} subtitle={t.auth.reset.subtitle}>
      {done ? (
        <div className={styles.form}>
          <Alert tone="success">{t.auth.reset.done}</Alert>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && <Alert>{error}</Alert>}
          <TextField
            label={t.auth.reset.code}
            autoComplete="one-time-code"
            value={token}
            error={touched && !token.trim() ? t.auth.reset.codeRequired : undefined}
            onChange={(event) => setToken(event.target.value)}
          />
          <PasswordField
            label={t.auth.reset.newPassword}
            name="new-password"
            autoComplete="new-password"
            revealed={showPasswords}
            onToggleReveal={() => setShowPasswords((shown) => !shown)}
            value={password}
            error={touched ? (passwordProblem(password) ?? undefined) : undefined}
            onChange={(event) => setPassword(event.target.value)}
          />
          <div className={styles.passwordRow}>
            <button type="button" className={styles.link} onClick={suggestPassword}>
              {t.auth.generatePassword}
            </button>
          </div>
          <PasswordField
            label={t.auth.reset.repeat}
            name="confirm-password"
            autoComplete="new-password"
            revealed={showPasswords}
            onToggleReveal={() => setShowPasswords((shown) => !shown)}
            value={confirm}
            error={touched && confirm !== password ? t.auth.reset.mismatch : undefined}
            onChange={(event) => setConfirm(event.target.value)}
          />
          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {t.auth.reset.submit}
          </Button>
        </form>
      )}
      <p className={styles.bottom}>
        <Link to="/login" className={styles.link}>
          {t.auth.reset.back}
        </Link>
      </p>
    </AuthLayout>
  );
}
