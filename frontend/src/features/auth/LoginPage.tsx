import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { homeByRole } from '../../shared/auth/homeByRole';
import { useAuth } from '../../shared/auth/useAuth';
import { errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { offerToSaveCredentials } from '../../shared/lib/credentials';
import { PasswordField, TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';

type Audience = 'PATIENT' | 'DOCTOR';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [audience, setAudience] = useState<Audience>('PATIENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password, remember);
      offerToSaveCredentials(email.trim(), password, user.fullName);
      // The tab is only a hint: the backend decides the role, so we route by the real one.
      const from = (location.state as { from?: string } | null)?.from;
      const home = homeByRole[user.role];
      navigate(from?.startsWith(home) ? from : home, { replace: true });
    } catch (caught) {
      setError(errorMessage(caught, { 401: 'Невірна пошта або пароль' }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Вхід до кабінету" subtitle="Персональна медична картка" tagline="Taborovets Medical Card">
      <div className={styles.tabs} role="tablist" aria-label="Хто входить">
        {(['PATIENT', 'DOCTOR'] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={audience === value}
            className={`${styles.tab} ${audience === value ? styles.tabActive : ''}`}
            onClick={() => setAudience(value)}
          >
            {value === 'PATIENT' ? 'Я пацієнт' : 'Я лікар'}
          </button>
        ))}
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error && <Alert>{error}</Alert>}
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
          name="password"
          autoComplete="current-password"
          revealed={showPassword}
          onToggleReveal={() => setShowPassword((shown) => !shown)}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className={styles.row}>
          <label className={styles.checkbox}>
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            Запамʼятати мене
          </label>
          <Link to="/forgot-password" className={styles.link}>
            Забули пароль?
          </Link>
        </div>
        <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!email || !password}>
          Увійти
        </Button>
      </form>

      <p className={styles.bottom}>
        Немає акаунту?{' '}
        <Link to={`/register?role=${audience}`} className={styles.link}>
          Зареєструватись
        </Link>
      </p>
    </AuthLayout>
  );
}
