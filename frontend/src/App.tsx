import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { homeByRole } from './shared/auth/homeByRole';
import { GuestOnly, RequireRole } from './shared/auth/routing';
import { useAuth } from './shared/auth/useAuth';
import { AppLayout, type NavItem } from './shared/layout/AppLayout';
import { Loader } from './shared/ui/States';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { NotFoundPage } from './NotFoundPage';

// Each role's cabinet is a separate chunk: a patient never downloads the doctor's code.
const DashboardPage = lazy(() => import('./features/patient/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const CardPage = lazy(() => import('./features/patient/CardPage').then((m) => ({ default: m.CardPage })));
const DocumentsPage = lazy(() => import('./features/patient/DocumentsPage').then((m) => ({ default: m.DocumentsPage })));
const VisitsPage = lazy(() => import('./features/patient/VisitsPage').then((m) => ({ default: m.VisitsPage })));
const SettingsPage = lazy(() => import('./features/patient/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const PatientsPage = lazy(() => import('./features/doctor/PatientsPage').then((m) => ({ default: m.PatientsPage })));
const PatientDetailPage = lazy(() =>
  import('./features/doctor/PatientDetailPage').then((m) => ({ default: m.PatientDetailPage })),
);
const AuditPage = lazy(() => import('./features/admin/AuditPage').then((m) => ({ default: m.AuditPage })));

const patientNav: NavItem[] = [
  { to: '/patient', label: (t) => t.nav.overview, end: true },
  { to: '/patient/card', label: (t) => t.nav.myCard },
  { to: '/patient/documents', label: (t) => t.nav.documents },
  { to: '/patient/visits', label: (t) => t.nav.visits },
  { to: '/patient/settings', label: (t) => t.nav.settings },
];

const doctorNav: NavItem[] = [{ to: '/doctor', label: (t) => t.nav.myPatients }];
const adminNav: NavItem[] = [{ to: '/admin', label: (t) => t.nav.audit, end: true }];

function RootRedirect() {
  const { status, user } = useAuth();
  if (status === 'loading') return <Loader />;
  return <Navigate to={user ? homeByRole[user.role] : '/login'} replace />;
}

const lazyPage = (element: React.ReactNode) => <Suspense fallback={<Loader />}>{element}</Suspense>;

const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  { path: '/login', element: <GuestOnly><LoginPage /></GuestOnly> },
  { path: '/register', element: <GuestOnly><RegisterPage /></GuestOnly> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    path: '/patient',
    element: (
      <RequireRole role="PATIENT">
        <AppLayout nav={patientNav} roleLabel={(t) => t.nav.rolePatient} />
      </RequireRole>
    ),
    children: [
      { index: true, element: lazyPage(<DashboardPage />) },
      { path: 'card', element: lazyPage(<CardPage />) },
      { path: 'documents', element: lazyPage(<DocumentsPage />) },
      { path: 'visits', element: lazyPage(<VisitsPage />) },
      { path: 'settings', element: lazyPage(<SettingsPage />) },
    ],
  },
  {
    path: '/doctor',
    element: (
      <RequireRole role="DOCTOR">
        <AppLayout
          nav={doctorNav}
          caption={(t) => t.nav.doctorCaption}
          roleLabel={(t) => t.nav.roleDoctor}
          avatarTone="info"
        />
      </RequireRole>
    ),
    children: [
      { index: true, element: lazyPage(<PatientsPage />) },
      { path: 'patients/:patientId', element: lazyPage(<PatientDetailPage />) },
    ],
  },
  {
    path: '/admin',
    element: (
      <RequireRole role="ADMIN">
        <AppLayout
          nav={adminNav}
          caption={(t) => t.nav.adminCaption}
          roleLabel={(t) => t.nav.roleAdmin}
          avatarTone="info"
        />
      </RequireRole>
    ),
    children: [{ index: true, element: lazyPage(<AuditPage />) }],
  },
  { path: '*', element: <NotFoundPage /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
