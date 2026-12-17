/** Ukrainian has three plural forms: 1 візит, 2 візити, 5 візитів (and 11–14 take the third). */
export function pluralUk(count: number, [one, few, many]: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function pluralEn(count: number, one: string, other: string): string {
  return count === 1 ? one : other;
}
