import type { BadgeTone } from '../ui/Badge';
import type { AllergySeverity, ConditionStatus, DocumentType, ReminderType } from '../api/types';

export const severityLabel: Record<AllergySeverity, string> = {
  MILD: 'легка',
  MODERATE: 'помірна',
  SEVERE: 'важка',
};

export const conditionStatusLabel: Record<ConditionStatus, string> = {
  ACTIVE: 'активний',
  RESOLVED: 'вилікувано',
};

export const documentTypeLabel: Record<DocumentType, string> = {
  LAB_RESULT: 'Аналізи',
  IMAGING: 'Знімки',
  DISCHARGE_SUMMARY: 'Виписки',
  PRESCRIPTION: 'Рецепти',
  OTHER: 'Інше',
};

export const reminderTypeLabel: Record<ReminderType, string> = {
  MEDICATION: 'Ліки',
  APPOINTMENT: 'Прийом',
};

export const severityTone: Record<AllergySeverity, BadgeTone> = {
  MILD: 'warning',
  MODERATE: 'warning',
  SEVERE: 'danger',
};
