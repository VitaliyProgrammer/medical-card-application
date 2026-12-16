// The backend sends dates without a time zone ("2026-09-02T10:30:00"). Parsing them by hand
// keeps them as wall-clock values: new Date("2026-09-02") would be treated as UTC midnight
// and could show the previous day for users west of Greenwich.
function parseLocal(value: string): Date {
  const [datePart = '', timePart = '00:00'] = value.split('T');
  const [year = 0, month = 1, day = 1] = datePart.split('-').map(Number);
  const [hours = 0, minutes = 0] = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

const dateFormat = new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: 'short', year: 'numeric' });
const shortDateTimeFormat = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
const timeFormat = new Intl.DateTimeFormat('uk-UA', { hour: '2-digit', minute: '2-digit' });

/** "02 вер. 2026 р." → "02 вер 2026" (the mockup style). */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  return dateFormat.format(parseLocal(value)).replace(/\./g, '').replace(/\s*р$/, '');
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  return `${formatDate(value)}, ${timeFormat.format(parseLocal(value))}`;
}

/** "14 вер, 10:30" for compact cards. */
export function formatShortDateTime(value: string): string {
  return shortDateTimeFormat.format(parseLocal(value)).replace(/\./g, '').replace(' о ', ', ');
}

export function formatTime(value: string): string {
  return timeFormat.format(parseLocal(value));
}

export function isToday(value: string, now: Date = new Date()): boolean {
  return parseLocal(value).toDateString() === now.toDateString();
}

export function isFuture(value: string, now: Date = new Date()): boolean {
  return parseLocal(value).getTime() > now.getTime();
}

/** "36 років", "21 рік", "3 роки": Ukrainian plural rules. */
export function formatAge(age: number | null | undefined): string {
  if (age === null || age === undefined) return '—';
  return `${age} ${pluralize(age, ['рік', 'роки', 'років'])}`;
}

export function pluralize(count: number, [one, few, many]: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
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
