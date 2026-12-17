import { describe, expect, it } from 'vitest';
import { partOfDay } from './partOfDay';

describe('partOfDay', () => {
  it.each([
    [4, 'night'],
    [5, 'morning'],
    [8, 'morning'],
    [9, 'day'],
    [16, 'day'],
    [17, 'evening'],
    [21, 'evening'],
    [22, 'night'],
    [0, 'night'],
  ])('%i:00 is %s', (hour, expected) => {
    expect(partOfDay(hour)).toBe(expected);
  });
});
