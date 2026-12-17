import type { BadgeTone } from '../ui/Badge';
import type { AllergySeverity } from '../api/types';

// Texts for these values live in the i18n dictionaries (t.labels.*); only the colours are here.
export const severityTone: Record<AllergySeverity, BadgeTone> = {
  MILD: 'warning',
  MODERATE: 'warning',
  SEVERE: 'danger',
};
