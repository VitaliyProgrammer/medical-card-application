import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../shared/api/client';
import type { Page, PatientSummary, ShareLink, Visit, VisitRequest } from '../../shared/api/types';
import { recordKeys } from '../medical-record/api';

export const PAGE_SIZE = 8;

export function useMyPatients(search: string, page: number) {
  return useQuery({
    queryKey: ['doctor', 'patients', search, page],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), size: String(PAGE_SIZE), sort: 'patient.user.fullName' });
      if (search) params.set('search', search);
      return api.get<Page<PatientSummary>>(`/api/care-links/my-patients?${params}`);
    },
    // Keep the old page on screen while the next one loads: no table flicker when paging or typing.
    placeholderData: keepPreviousData,
  });
}

export function useCreateVisit(patientId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: VisitRequest) => api.post<Visit>(`/api/patients/${patientId}/visits`, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: recordKeys.visits(patientId) });
      void queryClient.invalidateQueries({ queryKey: ['doctor', 'patients'] }); // "last visit" column
    },
  });
}

export function useCreateShareLink(patientId: number) {
  return useMutation({
    mutationFn: () => api.post<ShareLink>(`/api/patients/${patientId}/share-links`),
  });
}

export function useRevokeShareLink() {
  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/share-links/${id}`),
  });
}
