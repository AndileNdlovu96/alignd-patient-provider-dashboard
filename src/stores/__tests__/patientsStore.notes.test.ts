import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { usePatientsStore } from "../patientsStore";
import { makePatient } from "./factories";

describe("Patients Store – clinical note sorting immutability", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("does not mutate original clinicalSummary array when sorted externally", () => {
    const store = usePatientsStore();

    const originalNotes = [
      {
        id: "n1",
        providerId: "pr1",
        providerName: "Dr A",
        date: "2024-01-01T10:00:00Z",
        comment: "Older note"
      },
      {
        id: "n2",
        providerId: "pr2",
        providerName: "Dr B",
        date: "2024-02-01T10:00:00Z",
        comment: "Newer note"
      }
    ];

    store.patients = [
      makePatient({
        id: "p1",
        clinicalSummary: originalNotes
      })
    ];

    const patient = store.patientById("p1")!;

    const sorted = [...patient.clinicalSummary].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Ensure sorted order is correct
    expect(sorted[0]!.id).toBe("n2");

    // Ensure original array order is preserved
    expect(patient.clinicalSummary[0]!.id).toBe("n1");
  });
});