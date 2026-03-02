import type { Patient, Provider, Address, Program } from "../../types";

export function makeAddress(overrides: Partial<Address> = {}): Address {
  return {
    line1: "1 Test Street",
    line2: null,
    suburb: null,
    city: "Johannesburg",
    province: "Gauteng",
    postalCode: "2000",
    ...overrides
  };
}

export function makeProgram(overrides: Partial<Program> = {}): Program {
  return {
    name: "Test Program",
    type: "General",
    phase: "Standard Ongoing",
    ...overrides
  };
}

export function makePatient(overrides: Partial<Patient> = {}): Patient {
  const firstName = overrides.firstName ?? "Test";
  const lastName = overrides.lastName ?? "Patient";

  return {
    id: overrides.id ?? "patient-1",
    firstName,
    lastName,
    fullName: overrides.fullName ?? `${firstName} ${lastName}`,
    membershipNumber: overrides.membershipNumber ?? "MED-TEST-0001",
    schemeAdministrator: overrides.schemeAdministrator ?? "Discovery Health",
    dependencyCode: overrides.dependencyCode ?? "00",
    program: overrides.program ?? makeProgram(),
    address: overrides.address ?? makeAddress(),
    providerCount: overrides.providerCount ?? 0,
    providers: overrides.providers ?? [],
    clinicalSummary: overrides.clinicalSummary ?? []
  };
}

export function makeProvider(overrides: Partial<Provider> = {}): Provider {
  return {
    id: overrides.id ?? "provider-1",
    name: overrides.name ?? "Provider A",
    type: overrides.type ?? "Independent Nurse",
    patientCount: overrides.patientCount ?? 0,
    patients: overrides.patients ?? []
  };
}