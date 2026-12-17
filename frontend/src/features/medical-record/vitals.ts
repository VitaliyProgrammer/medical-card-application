import type { Visit } from '../../shared/api/types';
import { messages } from '../../shared/i18n';

export function vitalsSummary(visit: Visit): string[] {
  const t = messages().record.vitals;
  const vitals: string[] = [];
  if (visit.bloodPressure) vitals.push(t.bloodPressure(visit.bloodPressure));
  if (visit.heartRate !== null) vitals.push(t.pulse(visit.heartRate));
  if (visit.temperatureCelsius !== null) vitals.push(`${visit.temperatureCelsius} °C`);
  if (visit.weightKg !== null) vitals.push(t.weight(visit.weightKg));
  return vitals;
}
