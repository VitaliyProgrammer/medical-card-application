import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuditPage } from '../features/admin/AuditPage';
import { PatientDetailPage } from '../features/doctor/PatientDetailPage';
import { PatientsPage } from '../features/doctor/PatientsPage';
import { CardPage } from '../features/patient/CardPage';
import { DashboardPage } from '../features/patient/DashboardPage';
import { DocumentsPage } from '../features/patient/DocumentsPage';
import { SettingsPage } from '../features/patient/SettingsPage';
import { VisitsPage } from '../features/patient/VisitsPage';
import type { CurrentUser } from '../shared/api/types';
import { AuthContext } from '../shared/auth/AuthContext';

// Smoke tests: every screen renders real-looking backend data without crashing.
const visit = {
  id: 1, doctorFullName: 'Ірина Мельник', visitDate: '2026-09-02T10:30:00', bloodPressure: '128/82',
  heartRate: 76, temperatureCelsius: 36.6, weightKg: 68, diagnosis: 'Планове спостереження', notes: 'Скарг немає',
};
const profile = {
  id: 1, fullName: 'Олена Ковальчук', email: 'olena@pulse.test', dateOfBirth: '1990-03-14', age: 36,
  bloodGroup: 'A(II) Rh+', address: null, emergencyContactName: 'Андрій', emergencyContactPhone: '+380671234567',
};
const responses: Record<string, unknown> = {
  '/api/patients/me': profile,
  '/api/patients/1': profile,
  allergies: [{ id: 1, name: 'Пеніцилін', severity: 'SEVERE', diagnosedAt: null, createdAt: '2026-01-01T00:00:00' }],
  conditions: [{ id: 1, name: 'Гіпертонія I ст.', status: 'ACTIVE', diagnosedAt: '2022-02-01', createdAt: '2026-01-01T00:00:00' }],
  visits: [visit],
  documents: [{ id: 1, documentType: 'LAB_RESULT', originalFileName: 'Аналіз.pdf', contentType: 'application/pdf',
    fileSize: 120000, uploadedByFullName: 'Олена Ковальчук', uploadedAt: '2026-09-01T09:00:00' }],
  reminders: [{ id: 1, title: 'Еналаприл 10 мг', type: 'MEDICATION', dueAt: '2099-01-01T20:00:00', notified: false }],
  'care-links': [{ id: 1, doctorId: 3, doctorFullName: 'Ірина Мельник', patientId: 1, patientFullName: 'Олена', assignedAt: '2026-01-01T00:00:00' }],
  'my-patients': { content: [{ id: 1, fullName: 'Олена Ковальчук', age: 36, allergies: ['Пеніцилін'], hasActiveConditions: true,
    lastVisitAt: '2026-09-02T10:30:00' }], totalElements: 1, totalPages: 1, number: 0, size: 8, first: true, last: true },
  'audit-entries': { content: [{ id: 1, performedByEmail: 'doc@pulse.test', action: 'CREATE_VISIT', methodName: 'createVisit',
    targetId: 1, outcome: 'SUCCESS', timestamp: '2026-09-02T10:30:00' }], totalElements: 1, totalPages: 1, number: 0, size: 20, first: true, last: true },
};

function respond(url: string): unknown {
  const path = url.split('?')[0]!;
  if (path in responses) return responses[path];
  const key = Object.keys(responses)
    .filter((name) => !name.startsWith('/') && path.includes(`/${name}`))
    .sort((a, b) => b.length - a.length)[0];
  if (!key) throw new Error(`Unmocked request: ${url}`);
  return responses[key];
}

const patient: CurrentUser = { id: 1, email: 'olena@pulse.test', fullName: 'Олена Ковальчук', role: 'PATIENT' };

function renderPage(page: ReactNode, { path = '/', route = '/' } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ status: 'authenticated', user: patient, login: vi.fn(), logout: vi.fn() }}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path={path} element={page} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe('pages render backend data', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) =>
      new Response(JSON.stringify(respond(String(input))), { status: 200, headers: { 'Content-Type': 'application/json' } })));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('patient dashboard', async () => {
    renderPage(<DashboardPage />);
    // The greeting depends on the clock (see partOfDay.test.ts), so only the name is checked here.
    expect(await screen.findByText(/, Олена 👋/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Завантажити PDF/ })).toHaveLength(1);
    expect(await screen.findByText(/Еналаприл 10 мг/)).toBeInTheDocument();
    expect(await screen.findByText('Пеніцилін')).toBeInTheDocument();
    expect(screen.queryByText('Швидкі дії')).not.toBeInTheDocument();
    expect(screen.queryByText('Екстрена інформація')).not.toBeInTheDocument();
  });

  it('visits page shows the history without PDF buttons (they live on the Overview)', async () => {
    renderPage(<VisitsPage />);
    expect(await screen.findByText('Скарг немає')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /PDF/ })).not.toBeInTheDocument(); // no duplicate of the Overview
    expect(screen.getByText('АТ 128/82')).toBeInTheDocument();
  });

  it('medical card', async () => {
    renderPage(<CardPage />);
    expect(await screen.findByDisplayValue('Олена Ковальчук')).toBeInTheDocument();
    expect(screen.getByDisplayValue('36 років')).toBeInTheDocument();
  });

  it('documents', async () => {
    renderPage(<DocumentsPage />);
    expect(await screen.findByText('Аналіз.pdf')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Аналізи · 1' })).toBeInTheDocument();
  });

  it('settings', async () => {
    renderPage(<SettingsPage />);
    expect(await screen.findByText('Ірина Мельник')).toBeInTheDocument();
    expect(await screen.findByText('Еналаприл 10 мг')).toBeInTheDocument();
  });

  it('doctor patients list', async () => {
    renderPage(<PatientsPage />);
    expect(await screen.findByText('Олена Ковальчук')).toBeInTheDocument();
    expect(screen.getByText('⚠ алергія')).toBeInTheDocument();
    expect(screen.getByText('хронічний стан')).toBeInTheDocument();
  });

  it('doctor patient card', async () => {
    renderPage(<PatientDetailPage />, { path: '/doctor/patients/:patientId', route: '/doctor/patients/1' });
    expect(await screen.findByRole('heading', { name: 'Олена Ковальчук' })).toBeInTheDocument();
    expect(await screen.findByText('Скарг немає')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Зберегти візит' })).toBeInTheDocument();
  });

  it('admin audit log', async () => {
    renderPage(<AuditPage />);
    expect(await screen.findByText('CREATE_VISIT')).toBeInTheDocument();
  });
});
