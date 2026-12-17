import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../../shared/auth/useAuth';
import { homeByRole } from '../../shared/auth/homeByRole';
import { errorDetails, errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { useT } from '../../shared/i18n';
import { offerToSaveCredentials } from '../../shared/lib/credentials';
import { PasswordField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';
import { passwordProblem } from './passwordPolicy';

type Role = 'PATIENT' | 'DOCTOR';

export function RegisterPage() {
  const t = useT();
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
  const repeatError = touched && repeatPassword !== password ? t.auth.register.mismatch : null;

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
      setError(errorMessage(caught, { 409: t.auth.register.conflict }));
      setDetails(errorDetails(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title={t.auth.register.title} subtitle={t.auth.register.subtitle}>
      <div className={styles.tabs} role="tablist" aria-label={t.auth.register.accountType}>
        {(['PATIENT', 'DOCTOR'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={role === value}
            className={`${styles.tab} ${role === value ? styles.tabActive : ''}`}
            onClick={() => setRole(value)}
          >
            {value === 'PATIENT' ? t.auth.iAmPatient : t.auth.iAmDoctor}
          </button>
        ))}
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert details={details}>{error}</Alert>
        )}
        <TextField
          label={t.auth.register.fullName}
          name="name"
          autoComplete="name"
          required
          value={fullName}
          error={touched && !fullName.trim() ? t.auth.register.fullNameRequired : undefined}
          onChange={(event) => setFullName(event.target.value)}
        />
        <TextField
          label={t.auth.email}
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          label={t.auth.password}
          name="new-password"
          autoComplete="new-password"
          revealed={showPasswords}
          onToggleReveal={() => setShowPasswords((shown) => !shown)}
          value={password}
          error={passwordError ?? undefined}
          hint={t.auth.register.passwordHint}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className={styles.passwordRow}>
          <button type="button" className={styles.link} onClick={suggestPassword}>
            {t.auth.register.generate}
          </button>
        </div>
        <PasswordField
          label={t.auth.register.repeat}
          name="confirm-password"
          autoComplete="new-password"
          revealed={showPasswords}
          onToggleReveal={() => setShowPasswords((shown) => !shown)}
          value={repeatPassword}
          error={repeatError ?? undefined}
          onChange={(event) => setRepeatPassword(event.target.value)}
        />
        <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!email}>
          {t.auth.register.submit}
        </Button>
      </form>

      <p className={styles.bottom}>
        {t.auth.register.haveAccount}{' '}
        <Link to="/login" className={styles.link}>
          {t.auth.register.login}
        </Link>
      </p>
    </AuthLayout>
  );
}
