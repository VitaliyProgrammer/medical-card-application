import type { Visit } from '../../shared/api/types';

export function vitalsSummary(visit: Visit): string[] {
  const vitals: string[] = [];
  if (visit.bloodPressure) vitals.push(`АТ ${visit.bloodPressure}`);
  if (visit.heartRate !== null) vitals.push(`пульс ${visit.heartRate}`);
  if (visit.temperatureCelsius !== null) vitals.push(`${visit.temperatureCelsius} °C`);
  if (visit.weightKg !== null) vitals.push(`${visit.weightKg} кг`);
  return vitals;
}
