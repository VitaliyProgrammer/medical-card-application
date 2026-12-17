import { ApiError } from '../api/client';
import { messages } from '../i18n';


/** Turns any thrown value into a short message for the UI, in the current language. */
export function errorMessage(error: unknown, overrides: Partial<Record<number, string>> = {}): string {
  const { errors } = messages();
  if (error instanceof ApiError) {
    const known = errors[error.status as keyof typeof errors] as string | undefined;
    return overrides[error.status] ?? known ?? errors.server;
  }
  return errors.network;
}

/**
 * Validation details from the backend: "dueAt: Цей час уже минув…". The field name is for developers,
 * the sentence is already in the interface language (we send Accept-Language), so only the sentence is shown.
 */
export function errorDetails(error: unknown): string[] {
  if (!(error instanceof ApiError) || error.status !== 400) return [];
  return error.details.map((detail) => detail.replace(/^[\w.[\]]+: /, ''));
}
