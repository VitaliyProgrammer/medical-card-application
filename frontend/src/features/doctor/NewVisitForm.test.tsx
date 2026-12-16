import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NewVisitForm } from './NewVisitForm';

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <NewVisitForm patientId={7} />
    </QueryClientProvider>,
  );
}

describe('NewVisitForm', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('blocks impossible vitals before calling the backend', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderForm();

    await userEvent.type(screen.getByLabelText('Пульс, уд/хв'), '999');
    await userEvent.type(screen.getByLabelText('АТ, мм рт.ст.'), 'high');
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти візит' }));

    expect(screen.getByText('20–250')).toBeInTheDocument();
    expect(screen.getByText('Формат 120/80')).toBeInTheDocument();
    expect(screen.getByText('Діагноз обовʼязковий')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends numbers (decimal comma accepted) and nulls for empty fields', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ id: 1 }), { status: 201, headers: { 'Content-Type': 'application/json' } }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderForm();

    await userEvent.type(screen.getByLabelText('Т° тіла'), '36,6');
    await userEvent.type(screen.getByLabelText('Діагноз'), 'ГРВІ');
    await userEvent.click(screen.getByRole('button', { name: 'Зберегти візит' }));

    expect(await screen.findByText('Візит збережено і додано до історії')).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/patients/7/visits');
    expect(JSON.parse(String(init?.body))).toEqual({
      bloodPressure: null,
      heartRate: null,
      temperatureCelsius: 36.6,
      weightKg: null,
      diagnosis: 'ГРВІ',
      notes: null,
    });
  });
});
