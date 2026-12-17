import { ApiError } from '../api/client';

const statusMessages: Record<number, string> = {
  400: 'Перевірте введені дані',
  401: 'Сесія завершилась, увійдіть знову',
  403: 'Недостатньо прав для цієї дії',
  404: 'Не знайдено',
  409: 'Такий запис уже існує',
  410: 'Термін дії посилання минув',
  429: 'Забагато спроб. Зачекайте хвилину й спробуйте знову',
};

/** Turns any thrown value into a short Ukrainian message for the UI. */
export function errorMessage(error: unknown, overrides: Partial<Record<number, string>> = {}): string {
  if (error instanceof ApiError) {
    return overrides[error.status] ?? statusMessages[error.status] ?? 'Сервер тимчасово недоступний';
  }
  return 'Немає зʼєднання з сервером';
}

/**
 * Validation details from the backend: "dueAt: Цей час уже минув…". The field name is for developers,
 * the sentence itself is already in Ukrainian (we send Accept-Language: uk), so only the sentence is shown.
 */
export function errorDetails(error: unknown): string[] {
  if (!(error instanceof ApiError) || error.status !== 400) return [];
  return error.details.map((detail) => detail.replace(/^[\w.[\]]+: /, ''));
}
