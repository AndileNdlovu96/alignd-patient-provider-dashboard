import { defineStore } from "pinia";
import type { Patient, Provider, LinkedProvider } from "../types";
import { fetchPatients, fetchProviders } from "../api/mockApi";

export interface PatientsFilters {
  programmeType: string | "All";
  programmePhase: string | "All";
  query: string;
}

export const usePatientsStore = defineStore("patients", {
  state: () => ({
    patients: [] as Patient[],
    providers: [] as Provider[],
    loading: false,
    error: null as string | null,
    bootstrapped: false,
    filters: {
      programmeType: "All",
      programmePhase: "All",
      query: ""
    } as PatientsFilters
  }),

  getters: {
    programmeTypes(state): string[] {
      const set = new Set<string>();
      for (const p of state.patients) set.add(p.program.type);
      return ["All", ...Array.from(set).sort()];
    },

    programmePhases(state): string[] {
      const set = new Set<string>();
      for (const p of state.patients) set.add(p.program.phase);
      return ["All", ...Array.from(set).sort()];
    },

    providerTypes(state): string[] {
      const set = new Set<string>();
      for (const pr of state.providers) set.add(pr.type);
      return ["All", ...Array.from(set).sort()];
    },

    filteredPatients(state): Patient[] {
      const q = state.filters.query.trim().toLowerCase();

      return state.patients.filter((p) => {
        const matchType =
          state.filters.programmeType === "All" ||
          p.program.type === state.filters.programmeType;

        const matchPhase =
          state.filters.programmePhase === "All" ||
          p.program.phase === state.filters.programmePhase;

        const matchQuery =
          !q ||
          p.fullName.toLowerCase().includes(q) ||
          p.membershipNumber.toLowerCase().includes(q);

        return matchType && matchPhase && matchQuery;
      });
    },

    patientById: (state) => {
      return (id: string) => state.patients.find((p) => p.id === id) ?? null;
    }
  },

  actions: {
    async bootstrap(): Promise<void> {
      if (this.loading) return;
      if (this.bootstrapped) return;
      
      this.loading = true;
      this.error = null;

      try {
        const [patients, providers] = await Promise.all([
          fetchPatients(),
          fetchProviders()
        ]);
        
        // Normalize counts (defensive coding)
        this.patients = patients.map((p) => ({
          ...p,
          providerCount: p.providers?.length ?? p.providerCount ?? 0
        }));

        this.providers = providers.map((pr) => ({
          ...pr,
          patientCount: pr.patients?.length ?? pr.patientCount ?? 0
        }));
        
        this.bootstrapped = true;
      } catch (e: unknown) {
        this.error = e instanceof Error ? e.message : "Unknown error";
      } finally {
        this.loading = false;
      }
    },

    setProgrammeType(value: string | "All") {
      this.filters.programmeType = value;
    },

    setProgrammePhase(value: string | "All") {
      this.filters.programmePhase = value;
    },

    setQuery(value: string) {
      this.filters.query = value;
    },

    /**
     * Single source of truth for "Reset filters" behaviour.
     * We mutate fields (instead of replacing `filters`) to keep reactivity predictable.
     */
    resetFilters() {
      this.filters.programmeType = "All";
      this.filters.programmePhase = "All";
      this.filters.query = "";
    },

    linkProvidersToPatient(patientId: string, providerIds: string[]) {
      const patient = this.patients.find((p) => p.id === patientId);
      if (!patient) return;

      const selected = this.providers
        .filter((p) => providerIds.includes(p.id))
        .map<LinkedProvider>((p) => ({
          id: p.id,
          name: p.name,
          type: p.type
        }));

      const existingIds = new Set(patient.providers.map((p) => p.id));
      const toAdd = selected.filter((p) => !existingIds.has(p.id));

      if (!toAdd.length) return;

      // Optimistic update
      patient.providers = [...patient.providers, ...toAdd];
      patient.providerCount = patient.providers.length;

      // Keep provider side consistent
      for (const pr of this.providers) {
        if (providerIds.includes(pr.id)) {
          const already = pr.patients.some((x) => x.id === patient.id);
          if (!already) {
            pr.patients = [
              ...pr.patients,
              {
                id: patient.id,
                fullName: patient.fullName,
                membershipNumber: patient.membershipNumber
              }
            ];
            pr.patientCount = pr.patients.length;
          }
        }
      }
    }
  }
});