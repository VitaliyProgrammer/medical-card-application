export type PartOfDay = 'morning' | 'day' | 'evening' | 'night';

/** 05–09 morning, 09–17 day, 17–22 evening, 22–05 night (by the user's own clock). */
export function partOfDay(hour: number): PartOfDay {
  if (hour >= 5 && hour < 9) return 'morning';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}
