import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { useT } from '../../shared/i18n';
import { TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';

export function ForgotPasswordPage() {
  const t = useT();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title={t.auth.forgot.title} subtitle={t.auth.forgot.subtitle}>
      {sent ? (
        <div className={styles.form}>
          {/* Same answer whether the email exists or not: the backend doesn't reveal accounts. */}
          <Alert tone="success">{t.auth.forgot.sent}</Alert>
          <Link to="/reset-password" className={styles.link}>
            {t.auth.forgot.haveCode}
          </Link>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {error && <Alert>{error}</Alert>}
          <TextField
            label={t.auth.email}
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!email}>
            {t.auth.forgot.submit}
          </Button>
        </form>
      )}
      <p className={styles.bottom}>
        <Link to="/login" className={styles.link}>
          {t.auth.forgot.back}
        </Link>
      </p>
    </AuthLayout>
  );
}
