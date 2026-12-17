import { messages } from '../i18n';

// The backend sends dates without a time zone ("2026-09-02T10:30:00"). Parsing them by hand
// keeps them as wall-clock values: new Date("2026-09-02") would be treated as UTC midnight
// and could show the previous day for users west of Greenwich.
function parseLocal(value: string): Date {
  const [datePart = '', timePart = '00:00'] = value.split('T');
  const [year = 0, month = 1, day = 1] = datePart.split('-').map(Number);
  const [hours = 0, minutes = 0] = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

// Formatters are cached per language: creating Intl objects on every render is not free.
const formatters = new Map<string, Record<'date' | 'shortDateTime' | 'time', Intl.DateTimeFormat>>();

function intl() {
  const { locale } = messages();
  let cached = formatters.get(locale);
  if (!cached) {
    cached = {
      date: new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }),
      shortDateTime: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      time: new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }),
    };
    formatters.set(locale, cached);
  }
  return cached;
}

/** "02 вер. 2026 р." → "02 вер 2026" (the mockup style); English: "02 Sept 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  return intl().date.format(parseLocal(value)).replace(/\./g, '').replace(/\s*р$/, '');
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return `${formatDate(value)}, ${intl().time.format(parseLocal(value))}`;
}

/** "14 вер, 10:30" for compact cards. */
export function formatShortDateTime(value: string): string {
  return intl().shortDateTime.format(parseLocal(value)).replace(/\./g, '').replace(' о ', ', ');
}

export function formatTime(value: string): string {
  return intl().time.format(parseLocal(value));
}

export function isToday(value: string, now: Date = new Date()): boolean {
  return parseLocal(value).toDateString() === now.toDateString();
}

export function isFuture(value: string, now: Date = new Date()): boolean {
  return parseLocal(value).getTime() > now.getTime();
}

/** "36 років" / "36 years": plural rules live in the dictionaries. */
export function formatAge(age: number | null | undefined): string {
  if (age === null || age === undefined) return '—';
  return messages().units.years(age);
}

export function formatFileSize(bytes: number): string {
  const { units } = messages();
  if (bytes < 1024) return `${bytes} ${units.bytes}`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} ${units.kilobytes}`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${units.megabytes}`;
}

/** "Олена Ковальчук" → "ОК" for avatars. */
export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function firstName(fullName: string): string {
  return fullName.split(/\s+/)[0] ?? fullName;
}
