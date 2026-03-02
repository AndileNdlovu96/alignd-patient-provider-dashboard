export type ProgrammeType =
  | "Respiratory"
  | "Cardiac"
  | "Diabetes"
  | "General"
  | string;

export type ProgrammePhase =
  | "Standard Ongoing"
  | "Standard Intensive"
  | "Remote Intensive"
  | string;

export interface Address {
  line1: string;
  line2?: string | null;
  suburb?: string | null;
  city: string;
  province: string;
  postalCode: string;
}

export interface Program {
  name: string;
  type: ProgrammeType;
  phase: ProgrammePhase;
}

export interface ClinicalNote {
  id: string;
  providerId: string;
  providerName: string;
  date: string; // ISO string
  comment: string;
}

export interface LinkedProvider {
  id: string;
  name: string;
  type: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  membershipNumber: string;
  schemeAdministrator: string;
  dependencyCode: string;
  program: Program;
  address: Address;
  providerCount: number;
  providers: LinkedProvider[];
  clinicalSummary: ClinicalNote[];
}

export interface Provider {
  id: string;
  name: string;
  type: string;
  patientCount: number;
  patients: Array<{
    id: string;
    fullName: string;
    membershipNumber: string;
  }>;
}