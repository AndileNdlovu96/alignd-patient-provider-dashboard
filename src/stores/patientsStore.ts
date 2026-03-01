import { defineStore } from "pinia";
import type { Patient, Provider, LinkedProvider } from "../types";
import { fetchPatients, fetchProviders } from "../api/mockApi";

type Filters = {
  query: string;
  programmeType: string;
  programmePhase: string;
};

export const usePatientsStore = defineStore("patients", {
  state: () => ({
    loading: false as boolean,
    error: null as string | null,

    patients: [] as Patient[],
    providers: [] as Provider[],

    filters: {
      query: "",
      programmeType: "All",
      programmePhase: "All"
    } as Filters,

    _bootstrapped: false as boolean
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
    async bootstrap() {
      if (this._bootstrapped) return;

      this.loading = true;
      this.error = null;

      try {
        const [patients, providers] = await Promise.all([
          fetchPatients(),
          fetchProviders()
        ]);

        // Make copies so we own the arrays in state (avoid accidental shared refs)
        this.patients = patients.map((p) => ({
          ...p,
          providers: [...p.providers],
          clinicalSummary: [...p.clinicalSummary]
        }));

        this.providers = providers.map((pr) => ({
          ...pr,
          patients: [...pr.patients]
        }));

        this._bootstrapped = true;
      } catch (e: any) {
        this.error = e?.message ?? "Failed to load data";
      } finally {
        this.loading = false;
      }
    },

    setQuery(v: string) {
      this.filters.query = v;
    },
    setProgrammeType(v: string) {
      this.filters.programmeType = v;
    },
    setProgrammePhase(v: string) {
      this.filters.programmePhase = v;
    },

    /**
     * Optimistic link: update patient/providers state immediately.
     * In a real backend, we'd:
     * - call API
     * - rollback on failure
     * - reconcile with server response
     */
    linkProvidersToPatient(patientId: string, providerIds: string[]) {
      const patient = this.patients.find((p) => p.id === patientId);
      if (!patient) return;

      // Build a quick lookup of existing links (idempotency)
      const existing = new Set(patient.providers.map((p) => p.id));

      for (const providerId of providerIds) {
        if (existing.has(providerId)) continue;

        const provider = this.providers.find((pr) => pr.id === providerId);
        if (!provider) continue;

        const link: LinkedProvider = {
          id: provider.id,
          name: provider.name,
          type: provider.type
        };

        // Patient side
        patient.providers.push(link);
        patient.providerCount = patient.providers.length;

        // Provider side
        const alreadyHasPatient = provider.patients.some((x) => x.id === patient.id);
        if (!alreadyHasPatient) {
          provider.patients.push({
            id: patient.id,
            fullName: patient.fullName,
            membershipNumber: patient.membershipNumber
          });
          provider.patientCount = provider.patients.length;
        }

        existing.add(providerId);
      }
    }
  }
});