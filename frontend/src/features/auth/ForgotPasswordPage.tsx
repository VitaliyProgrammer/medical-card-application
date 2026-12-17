import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { errorMessage } from '../../shared/lib/errors';
import { Button } from '../../shared/ui/Button';
import { TextField } from '../../shared/ui/Field';
import { Alert } from '../../shared/ui/States';
import { authApi } from './api';
import { AuthLayout } from './AuthLayout';
import styles from './AuthForm.module.css';

export function ForgotPasswordPage() {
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
    <AuthLayout title="Відновлення пароля" subtitle="надішлемо код для скидання на пошту">
      {sent ? (
        <div className={styles.form}>
          {/* Same answer whether the email exists or not: the backend doesn't reveal accounts. */}
          <Alert tone="success">Якщо акаунт із цією поштою існує, ми надіслали лист із кодом.</Alert>
          <Link to="/reset-password" className={styles.link}>
            У мене є код → ввести новий пароль
          </Link>
        </div>
      ) : (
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
          <Button type="submit" size="lg" fullWidth loading={submitting} disabled={!email}>
            Надіслати код
          </Button>
        </form>
      )}
      <p className={styles.bottom}>
        <Link to="/login" className={styles.link}>
          ← Повернутися до входу
        </Link>
      </p>
    </AuthLayout>
  );
}
