<template>
  <section class="page">
    <div class="page-header">
      <h1 class="h1">Patients</h1>
      <div class="subtle">Search, filter, and open a patient record.</div>
    </div>

    <div class="card">
      <div class="filters">
        <Input v-model="query" label="Search" placeholder="Name or membership number…" />
        <Select v-model="programmeType" label="Programme Type" :options="programmeTypes" />
        <Select v-model="programmePhase" label="Programme Phase" :options="programmePhases" />
      </div>

      <div class="toolbar" style="margin-bottom: 10px">
        <div class="subtle">Tip: click a row to open details.</div>
        <Button variant="ghost" @click="resetFilters">Reset filters</Button>
      </div>

      <LoadingState v-if="loading" />

      <ErrorState v-else-if="error" :message="error" />

      <EmptyState
        v-else-if="!rows.length"
        title="No patients found"
        description="Try adjusting the search or filters."
      />

      <div v-else class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Full Name</th>
              <th>Membership #</th>
              <th>Scheme Admin</th>
              <th>Dep Code</th>
              <th>Programme</th>
              <th>Phase</th>
              <th>Providers</th>
              <th>Address</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="p in pagedRows" :key="p.id" class="row" @click="openPatient(p.id)">
              <td class="cell-strong">{{ p.fullName }}</td>
              <td>{{ p.membershipNumber }}</td>
              <td>{{ p.schemeAdministrator }}</td>
              <td>{{ p.dependencyCode }}</td>
              <td>
                <div class="stack-tight">
                  <div>{{ p.program.name }}</div>
                  <div class="cell-muted">{{ p.program.type }}</div>
                </div>
              </td>
              <td>{{ p.program.phase }}</td>
              <td>
                <RouterLink :to="`/patients/${p.id}`" @click.stop>
                  <Badge variant="primary">{{ p.providerCount }}</Badge>
                </RouterLink>
              </td>
              <td class="cell-muted">{{ formatAddress(p.address) }}</td>
            </tr>
          </tbody>
        </table>

        <div class="pagination">
          <div class="subtle">Showing {{ pageStart + 1 }}–{{ pageEnd }} of {{ rows.length }}</div>
          <div class="pagination-actions">
            <Button variant="ghost" :disabled="page === 1" @click="page--">Prev</Button>
            <div class="page-pill">Page {{ page }}</div>
            <Button variant="ghost" :disabled="pageEnd >= rows.length" @click="page++">Next</Button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { storeToRefs } from "pinia";
import { usePatientsStore } from "../stores/patientsStore";

import Input from "../components/Input.vue";
import Select from "../components/Select.vue";
import Badge from "../components/Badge.vue";
import Button from "../components/Button.vue";
import LoadingState from "../components/LoadingState.vue";
import EmptyState from "../components/EmptyState.vue";
import ErrorState from "../components/ErrorState.vue";

import { formatAddress } from "../lib/format";

const router = useRouter();
const store = usePatientsStore();
const { loading, error } = storeToRefs(store);

const page = ref(1);
const pageSize = 3;

onMounted(async () => {
  // Avoid overwriting in-memory changes by re-fetching.
  if (!store.bootstrapped) {
    await store.bootstrap();
  }
});

const programmeTypes = computed(() => store.programmeTypes);
const programmePhases = computed(() => store.programmePhases);

const query = computed({
  get: () => store.filters.query,
  set: (v: string) => store.setQuery(v)
});
const programmeType = computed({
  get: () => store.filters.programmeType,
  set: (v: string) => store.setProgrammeType(v)
});
const programmePhase = computed({
  get: () => store.filters.programmePhase,
  set: (v: string) => store.setProgrammePhase(v)
});

const rows = computed(() => store.filteredPatients);

watch([query, programmeType, programmePhase], () => {
  page.value = 1;
});

const pageStart = computed(() => (page.value - 1) * pageSize);
const pageEnd = computed(() => Math.min(pageStart.value + pageSize, rows.value.length));
const pagedRows = computed(() => rows.value.slice(pageStart.value, pageEnd.value));

function openPatient(id: string) {
  router.push({ name: "patient-detail", params: { id } });
}

function resetFilters() {
  store.resetFilters();
}
</script>