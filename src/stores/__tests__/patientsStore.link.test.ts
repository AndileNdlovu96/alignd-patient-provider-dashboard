import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { usePatientsStore } from "../patientsStore";
import { makePatient, makeProvider } from "./factories";

describe("Patients Store – linkProvidersToPatient", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("adds providers to patient and increments counts", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "p1",
        fullName: "Test Patient",
        providers: [],
        providerCount: 0
      })
    ];

    store.providers = [
      makeProvider({
        id: "pr1",
        name: "Provider A",
        type: "Nurse",
        patientCount: 0,
        patients: []
      })
    ];

    store.linkProvidersToPatient("p1", ["pr1"]);

    const patient = store.patientById("p1")!;
    const provider = store.providers.find((x) => x.id === "pr1")!;

    expect(patient.providerCount).toBe(1);
    expect(patient.providers.map((p) => p.id)).toEqual(["pr1"]);

    expect(provider.patientCount).toBe(1);
    expect(provider.patients.map((p) => p.id)).toEqual(["p1"]);
  });

  it("prevents duplicate provider links (idempotent behavior)", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "p1",
        fullName: "Test Patient",
        providers: [],
        providerCount: 0
      })
    ];

    store.providers = [
      makeProvider({
        id: "pr1",
        name: "Provider A",
        type: "Nurse",
        patientCount: 0,
        patients: []
      })
    ];

    // Link the same provider twice
    store.linkProvidersToPatient("p1", ["pr1"]);
    store.linkProvidersToPatient("p1", ["pr1"]);

    const patient = store.patientById("p1")!;
    const provider = store.providers.find((x) => x.id === "pr1")!;

    expect(patient.providers).toHaveLength(1);
    expect(patient.providerCount).toBe(1);

    expect(provider.patients).toHaveLength(1);
    expect(provider.patientCount).toBe(1);
    expect(provider.patients[0]!.id).toBe("p1");
  });

  it("only increments counts for newly added providers (existing + new in one call)", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "p1",
        fullName: "Test Patient",
        providers: [{ id: "pr1", name: "Provider A", type: "Nurse" }],
        providerCount: 1
      })
    ];

    store.providers = [
      makeProvider({
        id: "pr1",
        name: "Provider A",
        type: "Nurse",
        patientCount: 1,
        patients: [{ id: "p1", fullName: "Test Patient", membershipNumber: "MED-TEST-0001" }]
      }),
      makeProvider({
        id: "pr2",
        name: "Provider B",
        type: "Hospice",
        patientCount: 0,
        patients: []
      })
    ];

    store.linkProvidersToPatient("p1", ["pr1", "pr2"]);

    const patient = store.patientById("p1")!;
    const pr1 = store.providers.find((x) => x.id === "pr1")!;
    const pr2 = store.providers.find((x) => x.id === "pr2")!;

    // Patient: should now have pr1 + pr2 (no duplicate pr1)
    expect(patient.providers.map((p) => p.id).sort()).toEqual(["pr1", "pr2"]);
    expect(patient.providerCount).toBe(2);

    // Provider pr1: still only has patient once
    expect(pr1.patients).toHaveLength(1);
    expect(pr1.patientCount).toBe(1);

    // Provider pr2: now linked
    expect(pr2.patients).toHaveLength(1);
    expect(pr2.patientCount).toBe(1);
    expect(pr2.patients[0]!.id).toBe("p1");
  });
});