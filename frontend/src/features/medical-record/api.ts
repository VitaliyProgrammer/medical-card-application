import { useQuery } from '@tanstack/react-query';
import { api, apiDownload } from '../../shared/api/client';
import type { Allergy, Condition, DocumentType, MedicalDocument, PatientProfile, Visit } from '../../shared/api/types';

/** 'me' = the signed-in patient; a number = a patient opened by their doctor. */
export type PatientRef = 'me' | number;

export const patientPath = (patient: PatientRef) => `/api/patients/${patient}`;

// One key tree per patient: invalidating ['patient', ref] refreshes the whole card at once.
export const recordKeys = {
  all: (patient: PatientRef) => ['patient', patient] as const,
  profile: (patient: PatientRef) => [...recordKeys.all(patient), 'profile'] as const,
  allergies: (patient: PatientRef) => [...recordKeys.all(patient), 'allergies'] as const,
  conditions: (patient: PatientRef) => [...recordKeys.all(patient), 'conditions'] as const,
  visits: (patient: PatientRef) => [...recordKeys.all(patient), 'visits'] as const,
  documents: (patient: PatientRef, type?: DocumentType) =>
    [...recordKeys.all(patient), 'documents', type ?? 'ALL'] as const,
};

export function useProfile(patient: PatientRef) {
  return useQuery({
    queryKey: recordKeys.profile(patient),
    queryFn: () => api.get<PatientProfile>(patientPath(patient)),
  });
}

export function useAllergies(patient: PatientRef) {
  return useQuery({
    queryKey: recordKeys.allergies(patient),
    queryFn: () => api.get<Allergy[]>(`${patientPath(patient)}/allergies`),
  });
}

export function useConditions(patient: PatientRef) {
  return useQuery({
    queryKey: recordKeys.conditions(patient),
    queryFn: () => api.get<Condition[]>(`${patientPath(patient)}/conditions`),
  });
}

export function useVisits(patient: PatientRef) {
  return useQuery({
    queryKey: recordKeys.visits(patient),
    queryFn: () => api.get<Visit[]>(`${patientPath(patient)}/visits`),
  });
}

export function useDocuments(patient: PatientRef, type?: DocumentType) {
  return useQuery({
    queryKey: recordKeys.documents(patient, type),
    queryFn: () =>
      api.get<MedicalDocument[]>(`${patientPath(patient)}/documents${type ? `?type=${type}` : ''}`),
  });
}

export function downloadCardPdf(patient: PatientRef) {
  return apiDownload(`${patientPath(patient)}/export`, 'medical-card.pdf');
}

export function downloadDocument(patient: PatientRef, document: MedicalDocument) {
  return apiDownload(`${patientPath(patient)}/documents/${document.id}/download`, document.originalFileName);
}
