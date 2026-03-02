import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { usePatientsStore } from "../patientsStore";
import { makePatient } from "./factories";

describe("Patients Store – filtering", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("filters by programme type", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "1",
        fullName: "Test A",
        program: { name: "X", type: "Respiratory", phase: "Standard Ongoing" }
      }),
      makePatient({
        id: "2",
        fullName: "Test B",
        program: { name: "Y", type: "Cardiac", phase: "Standard Ongoing" }
      })
    ];

    store.setProgrammeType("Respiratory");

    const results = store.filteredPatients;

    // TS-safe: length assertion + non-null assertion
    expect(results).toHaveLength(1);
    expect(results[0]!.id).toBe("1");
  });

  it("filters by search query (name or membership number)", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "1",
        fullName: "Jane Doe",
        membershipNumber: "MED-123",
        program: { name: "X", type: "General", phase: "Standard Ongoing" }
      })
    ];

    store.setQuery("Jane");
    expect(store.filteredPatients).toHaveLength(1);

    store.setQuery("MED-123");
    expect(store.filteredPatients).toHaveLength(1);

    store.setQuery("No match");
    expect(store.filteredPatients).toHaveLength(0);
  });

  it("resetting filters returns all patients (reset behavior)", () => {
    const store = usePatientsStore();

    store.patients = [
      makePatient({
        id: "1",
        fullName: "Alpha",
        membershipNumber: "A",
        program: { name: "X", type: "Respiratory", phase: "Standard Ongoing" }
      }),
      makePatient({
        id: "2",
        fullName: "Beta",
        membershipNumber: "B",
        program: { name: "Y", type: "Cardiac", phase: "Remote Intensive" }
      })
    ];

    // Apply restrictive filters
    store.setProgrammeType("Respiratory");
    store.setProgrammePhase("Standard Ongoing");
    store.setQuery("Alpha");

    expect(store.filteredPatients).toHaveLength(1);
    expect(store.filteredPatients[0]!.id).toBe("1");

    // Use the real reset behaviour
    store.resetFilters();

    expect(store.filteredPatients).toHaveLength(2);
    expect(store.filteredPatients.map((p) => p.id).sort()).toEqual(["1", "2"]);
  });
});