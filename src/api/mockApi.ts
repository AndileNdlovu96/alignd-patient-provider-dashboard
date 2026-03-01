import patientsPayload from "../data/patients.json";
import providersPayload from "../data/providers.json";
import { delay } from "../lib/delay";
import type { Patient, Provider } from "../types";

function randomDelay(): number {
  return 400 + Math.floor(Math.random() * 400); // 400–800ms
}

export async function fetchPatients(): Promise<Patient[]> {
  await delay(randomDelay());
  return (patientsPayload as unknown as { patients: Patient[] }).patients;
}

export async function fetchProviders(): Promise<Provider[]> {
  await delay(randomDelay());
  return (providersPayload as unknown as { providers: Provider[] }).providers;
}