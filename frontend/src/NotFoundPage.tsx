import { Link } from 'react-router';
import { AuthLayout } from './features/auth/AuthLayout';

export function NotFoundPage() {
  return (
    <AuthLayout title="Сторінку не знайдено" subtitle="можливо, посилання застаріло">
      <p style={{ textAlign: 'center', marginTop: 24 }}>
        <Link to="/">На головну</Link>
      </p>
    </AuthLayout>
  );
}
