// Mirrors the backend DTOs (com.vitaliy.medcard.dto). The backend sends LocalDate as
// "2026-09-02" and LocalDateTime as "2026-09-02T10:30:00" (no zone): both are plain strings here.

export type UserRole = 'PATIENT' | 'DOCTOR' | 'ADMIN';
export type AllergySeverity = 'MILD' | 'MODERATE' | 'SEVERE';
export type ConditionStatus = 'ACTIVE' | 'RESOLVED';
export type ReminderType = 'MEDICATION' | 'APPOINTMENT';
export type DocumentType = 'LAB_RESULT' | 'IMAGING' | 'PRESCRIPTION' | 'DISCHARGE_SUMMARY' | 'OTHER';

export interface LoginResponse {
  token: string;
  refreshToken: string;
}

export interface CurrentUser {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface RegistrationRequest {
  email: string;
  password: string;
  repeatPassword: string;
  fullName: string;
  role: Exclude<UserRole, 'ADMIN'>;
}

export interface PatientProfile {
  id: number;
  fullName: string;
  email: string;
  dateOfBirth: string | null;
  age: number | null;
  bloodGroup: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
}

export interface PatientProfileRequest {
  dateOfBirth: string | null;
  bloodGroup: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
}

export interface Allergy {
  id: number;
  name: string;
  severity: AllergySeverity;
  diagnosedAt: string | null;
  createdAt: string;
}

export interface AllergyRequest {
  name: string;
  severity: AllergySeverity;
  diagnosedAt: string | null;
}

export interface Condition {
  id: number;
  name: string;
  status: ConditionStatus;
  diagnosedAt: string | null;
  createdAt: string;
}

export interface ConditionRequest {
  name: string;
  status: ConditionStatus;
  diagnosedAt: string | null;
}

export interface Visit {
  id: number;
  doctorFullName: string;
  visitDate: string;
  bloodPressure: string | null;
  heartRate: number | null;
  temperatureCelsius: number | null;
  weightKg: number | null;
  diagnosis: string;
  notes: string | null;
}

export interface VisitRequest {
  bloodPressure: string | null;
  heartRate: number | null;
  temperatureCelsius: number | null;
  weightKg: number | null;
  diagnosis: string;
  notes: string | null;
}

export interface MedicalDocument {
  id: number;
  documentType: DocumentType;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  uploadedByFullName: string;
  uploadedAt: string;
}

export interface Reminder {
  id: number;
  title: string;
  type: ReminderType;
  dueAt: string;
  notified: boolean;
}

export interface ReminderRequest {
  title: string;
  type: ReminderType;
  dueAt: string;
}

export interface CareLink {
  id: number;
  doctorId: number;
  doctorFullName: string;
  patientId: number;
  patientFullName: string;
  assignedAt: string;
}

export interface PatientSummary {
  id: number;
  fullName: string;
  age: number | null;
  allergies: string[];
  hasActiveConditions: boolean;
  lastVisitAt: string | null;
}

export interface ShareLink {
  id: number;
  token: string;
  expiresAt: string;
}

export interface AuditEntry {
  id: number;
  performedByEmail: string;
  action: string;
  methodName: string;
  targetId: number | null;
  outcome: string;
  timestamp: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
