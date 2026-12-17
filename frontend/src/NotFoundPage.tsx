import { Link } from 'react-router';
import { AuthLayout } from './features/auth/AuthLayout';
import { useT } from './shared/i18n';

export function NotFoundPage() {
  const t = useT();
  return (
    <AuthLayout title={t.auth.notFound.title} subtitle={t.auth.notFound.subtitle}>
      <p style={{ textAlign: 'center', marginTop: 24 }}>
        <Link to="/">{t.auth.notFound.home}</Link>
      </p>
    </AuthLayout>
  );
}
