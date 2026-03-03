<template>
  <section class="page">
    <div class="page-header page-header--detail">
        <div class="header-top">
            <h1 class="h1">Patient detail</h1>

            <div class="header-actions">
            <RouterLink to="/patients" class="router-btn">
                <Button variant="gold">← Back</Button>
            </RouterLink>
            </div>
        </div>
        <div class="subtle">View patient info, linked providers, and clinical notes.</div>
    </div>

    <LoadingState v-if="loading" />

    <EmptyState
      v-else-if="!patient"
      title="Patient not found"
      description="The patient ID in the URL doesn’t match any record."
    />

    <div v-else class="grid-2">
      <!-- Left: Patient info -->
      <div class="card">
        <div class="toolbar">
          <div>
            <div class="cell-strong" style="font-size: 18px">{{ patient.fullName }}</div>
            <div class="subtle">{{ patient.membershipNumber }}</div>
          </div>

          <Badge variant="primary">{{ patient.providerCount }} providers</Badge>
        </div>

        <h3 class="section-title">Patient information</h3>

        <div class="kv">
          <div class="k">Scheme Admin</div>
          <div class="v">{{ patient.schemeAdministrator }}</div>

          <div class="k">Dependency Code</div>
          <div class="v">{{ patient.dependencyCode }}</div>

          <div class="k">Programme</div>
          <div class="v">{{ patient.program.name }}</div>

          <div class="k">Programme Type</div>
          <div class="v">{{ patient.program.type }}</div>

          <div class="k">Programme Phase</div>
          <div class="v">{{ patient.program.phase }}</div>

          <div class="k">Address</div>
          <div class="v">{{ addressText }}</div>
        </div>
      </div>

      <!-- Right: Providers + Clinical summary -->
      <div class="page" style="gap: 14px">
        <!-- Providers -->
        <div class="card">
          <div class="toolbar">
            <h3 class="section-title" style="margin:0">Linked providers</h3>

            <!-- Now enabled + opens modal -->
            <Button variant="primary" @click="openLinkModal">
              Link provider
            </Button>
          </div>

          <EmptyState
            v-if="!patient.providers.length"
            title="No linked providers"
            description="Use “Link provider” to assign one or more providers."
          />

          <ul v-else class="list">
            <li v-for="pr in patient.providers" :key="pr.id" class="note">
              <div class="note-head">
                <div class="note-meta">
                  <div class="note-provider">{{ pr.name }}</div>
                  <div class="note-date">{{ pr.type }}</div>
                </div>

                <Badge variant="primary">{{ pr.type }}</Badge>
              </div>
            </li>
          </ul>
        </div>

        <!-- Clinical summary -->
        <div class="card">
          <h3 class="section-title">Clinical summary</h3>

          <EmptyState
            v-if="!sortedNotes.length"
            title="No clinical notes"
            description="This patient has no clinical summary entries."
          />

          <ul v-else class="list">
            <li v-for="n in sortedNotes" :key="n.id" class="note">
              <div class="note-head">
                <div class="note-meta">
                  <div class="note-provider">{{ n.providerName }}</div>
                  <div class="note-date">{{ formatDate(n.date) }}</div>
                </div>
                <Badge variant="primary">Note</Badge>
              </div>
              <div class="note-text">{{ n.comment }}</div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Link Provider Modal -->
    <LinkProviderModal
      v-if="isLinkModalOpen && patient"
      :patient-id="patient.id"
      :providers="providers"
      :already-linked-provider-ids="alreadyLinkedProviderIds"
      @close="closeLinkModal"
      @confirm="confirmLinkProviders"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { usePatientsStore } from "../stores/patientsStore";

import LoadingState from "../components/LoadingState.vue";
import EmptyState from "../components/EmptyState.vue";
import Badge from "../components/Badge.vue";
import Button from "../components/Button.vue";
import LinkProviderModal from "../components/LinkProviderModal.vue";

import { formatAddress } from "../lib/format";
import { formatDate } from "../lib/dates";

const route = useRoute();
const store = usePatientsStore();

// keep your original pattern
const { loading } = storeToRefs(store);

const patientId = computed(() => String(route.params.id));

onMounted(async () => {
  // Avoid overwriting in-memory changes by re-fetching.
  if (!store.bootstrapped) {
    await store.bootstrap();
  }
});

const patient = computed(() => store.patientById(patientId.value));

// FULL provider list (for the modal)
const providers = computed(() => store.providers ?? []);

// already-linked provider IDs (so modal can show "Linked" state + prevent duplicates)
const alreadyLinkedProviderIds = computed(() => {
  return patient.value?.providers?.map((p) => p.id) ?? [];
});

const addressText = computed(() => {
  if (!patient.value) return "";
  return formatAddress(patient.value.address);
});

/**
 * Sort notes without mutating store state.
 * `.sort()` mutates arrays, so we sort a copy.
 */
const sortedNotes = computed(() => {
  const notes = patient.value?.clinicalSummary ?? [];
  return [...notes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
});

// --- Modal wiring (minimal) ---
const isLinkModalOpen = ref(false);

function openLinkModal() {
  isLinkModalOpen.value = true;
}

function closeLinkModal() {
  isLinkModalOpen.value = false;
}

function confirmLinkProviders(selectedProviderIds: string[]) {
  if (!patient.value) return;

  // optimistic update via store action (prevents duplicates inside the store logic)
  store.linkProvidersToPatient(patient.value.id, selectedProviderIds);

  closeLinkModal();
}
</script>

<style scoped>
.page-header.page-header--detail{
  display: block; /* let the internal rows control layout */
}

.header-top{
  display:flex;
  align-items: center;         /* aligns button with the h1 baseline nicely */
  justify-content: space-between;
  gap: 16px;
}

.header-actions{
  flex: 0 0 auto;
}

.router-btn{
  display:inline-flex;
  text-decoration:none;
}

/* Mobile: allow wrapping */
@media (max-width: 720px){
  .header-top{
    flex-direction: column;
    align-items: flex-start;
  }
}

.grid-2{
  display:grid;
  grid-template-columns: 1.1fr .9fr;
  gap: 14px;
}
@media (max-width: 980px){
  .grid-2{ grid-template-columns: 1fr; }
}

.section-title{
  font-weight: 900;
  margin: 0 0 10px 0;
  font-size: 14px;
}

.kv{
  display:grid;
  grid-template-columns: 170px 1fr;
  gap: 10px 12px;
  font-size: 13px;
}
.k{ color: var(--muted); }
.v{ font-weight: 700; }

.list{
  margin:0;
  padding:0;
  list-style:none;
  display:flex;
  flex-direction:column;
  gap:10px;
}

.note{
  background: rgba(31,109,122,.05);
  border-radius: 16px;
  padding: 12px;
}
.note-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  margin-bottom: 6px;
}
.note-meta{
  display:flex;
  flex-direction:column;
  gap:2px;
}
.note-provider{ font-weight: 900; }
.note-date{ font-size: 12px; color: var(--muted); }
.note-text{ font-size: 13px; line-height: 1.35; }
</style>