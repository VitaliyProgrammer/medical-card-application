import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/client';
import { errorDetails, errorMessage } from './errors';

describe('errors', () => {
  it('shows the backend sentence without the technical field name', () => {
    const error = new ApiError(400, ['dueAt: Цей час уже минув — оберіть дату й час у майбутньому']);
    expect(errorMessage(error)).toBe('Перевірте введені дані');
    expect(errorDetails(error)).toEqual(['Цей час уже минув — оберіть дату й час у майбутньому']);
  });

  it('keeps messages that have no field name (e.g. passwords do not match)', () => {
    expect(errorDetails(new ApiError(400, ['Паролі не збігаються']))).toEqual(['Паролі не збігаються']);
  });

  it('has no details for anything but a validation error', () => {
    expect(errorDetails(new ApiError(403, ['Forbidden']))).toEqual([]);
  });
});
