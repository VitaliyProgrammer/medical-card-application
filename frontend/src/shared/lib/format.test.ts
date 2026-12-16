import { describe, expect, it } from 'vitest';
import { formatAge, formatDate, formatDateTime, initials, isToday } from './format';

describe('format', () => {
  it('uses Ukrainian plural forms for age', () => {
    expect(formatAge(1)).toBe('1 рік');
    expect(formatAge(3)).toBe('3 роки');
    expect(formatAge(11)).toBe('11 років');
    expect(formatAge(21)).toBe('21 рік');
    expect(formatAge(36)).toBe('36 років');
    expect(formatAge(null)).toBe('—');
  });

  it('keeps backend dates as wall-clock values (no time-zone shift)', () => {
    expect(formatDate('2026-09-02')).toMatch(/^02 вер\S* 2026$/);
    expect(formatDateTime('2026-01-01T00:30:00')).toMatch(/^01 січ\S* 2026, 00:30$/);
  });

  it('detects today without parsing as UTC', () => {
    expect(isToday('2026-12-16T23:59:00', new Date(2026, 11, 16, 8, 0))).toBe(true);
  });

  it('builds avatar initials', () => {
    expect(initials('Олена Ковальчук')).toBe('ОК');
    expect(initials('Ірина')).toBe('І');
  });
});
