import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type {
  Allergy,
  AllergyRequest,
  CareLink,
  Condition,
  ConditionRequest,
  DocumentType,
  MedicalDocument,
  PatientProfile,
  PatientProfileRequest,
  Reminder,
  ReminderRequest,
} from '../../shared/api/types';
import { recordKeys } from '../medical-record/api';

const ME = '/api/patients/me';

const patientKeys = {
  reminders: ['me', 'reminders'] as const,
  careLinks: ['me', 'care-links'] as const,
};

/** After any change to the card we refetch the whole ['patient', 'me'] tree: simple and always correct. */
function useInvalidateMyCard() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: recordKeys.all('me') });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: PatientProfileRequest) => api.put<PatientProfile>(ME, request),
    onSuccess: (profile) => queryClient.setQueryData(recordKeys.profile('me'), profile),
  });
}

export function useAddAllergy() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: (request: AllergyRequest) => api.post<Allergy>(`${ME}/allergies`, request),
    onSuccess: invalidate,
  });
}

export function useDeleteAllergy() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ME}/allergies/${id}`),
    onSuccess: invalidate,
  });
}

export function useAddCondition() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: (request: ConditionRequest) => api.post<Condition>(`${ME}/conditions`, request),
    onSuccess: invalidate,
  });
}

export function useDeleteCondition() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ME}/conditions/${id}`),
    onSuccess: invalidate,
  });
}

export function useUploadDocument() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: ({ file, documentType }: { file: File; documentType: DocumentType }) => {
      const form = new FormData();
      form.append('file', file);
      form.append('documentType', documentType);
      return api.post<MedicalDocument>(`${ME}/documents`, form);
    },
    onSuccess: invalidate,
  });
}

export function useDeleteDocument() {
  const invalidate = useInvalidateMyCard();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ME}/documents/${id}`),
    onSuccess: invalidate,
  });
}

export function useReminders() {
  return useQuery({
    queryKey: patientKeys.reminders,
    queryFn: () => api.get<Reminder[]>(`${ME}/reminders`),
  });
}

export function useAddReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: ReminderRequest) => api.post<Reminder>(`${ME}/reminders`, request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.reminders }),
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ME}/reminders/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.reminders }),
  });
}

export function useCareLinks() {
  return useQuery({
    queryKey: patientKeys.careLinks,
    queryFn: () => api.get<CareLink[]>(`${ME}/care-links`),
  });
}

export function useGrantDoctorAccess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (doctorEmail: string) => api.post<CareLink>(`${ME}/care-links`, { doctorEmail }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.careLinks }),
  });
}

export function useRevokeDoctorAccess() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ME}/care-links/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.careLinks }),
  });
}
