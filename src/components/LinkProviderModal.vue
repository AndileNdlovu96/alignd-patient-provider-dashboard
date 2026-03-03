<template>
  <Modal
    :open="true"
    title="Link providers"
    description="Select one or more providers to link to this patient."
    @close="emit('close')"
  >
    <div class="filters">
      <div class="field">
        <label class="label">Search</label>
        <input class="input" v-model="query" placeholder="Provider name..." />
      </div>

      <div class="field">
        <label class="label">Provider type</label>
        <select class="select" v-model="providerType">
          <option value="All">All</option>
          <option v-for="t in providerTypes" :key="t" :value="t">{{ t }}</option>
        </select>
      </div>
    </div>

    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th style="width: 56px"></th>
            <th>Provider</th>
            <th>Type</th>
            <th class="right">Patients</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="p in filteredProviders" :key="p.id" class="row">
            <td>
              <input
                type="checkbox"
                :checked="selectedIds.has(p.id)"
                :disabled="isAlreadyLinked(p.id)"
                @change="toggle(p.id)"
                aria-label="Select provider"
              />
            </td>

            <td class="cell-strong">{{ p.name }}</td>

            <td>
              <span v-if="isAlreadyLinked(p.id)" class="pill pill--linked">Linked</span>
              <span v-else-if="selectedIds.has(p.id)" class="pill pill--selected">Selected</span>
              <span v-else class="pill pill--neutral">{{ p.type }}</span>
            </td>

            <td class="right">
              <span class="badge badge--primary">{{ p.patientCount }}</span>
            </td>
          </tr>

          <tr v-if="filteredProviders.length === 0">
            <td colspan="4" class="empty">No providers found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <template #footer>
      <button class="btn btn--ghost" type="button" @click="emit('close')">
        Cancel
      </button>

      <button
        class="btn btn--primary"
        type="button"
        :disabled="confirmDisabled"
        @click="confirm"
      >
        Link selected ({{ selectedCount }})
      </button>
    </template>
  </Modal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import type { Provider } from "../types";
import Modal from "./Modal.vue";

const props = defineProps<{
  providers: Provider[];
  alreadyLinkedProviderIds: string[];
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "confirm", providerIds: string[]): void;
}>();

const query = ref("");
const providerType = ref<"All" | string>("All");
const selectedIds = ref<Set<string>>(new Set());

const alreadyLinked = computed(() => new Set(props.alreadyLinkedProviderIds));

const providerTypes = computed(() => {
  const set = new Set<string>();
  for (const p of props.providers) set.add(p.type);
  return Array.from(set).sort();
});

const filteredProviders = computed(() => {
  const q = query.value.trim().toLowerCase();

  return props.providers.filter((p) => {
    const matchQuery = !q || p.name.toLowerCase().includes(q);
    const matchType = providerType.value === "All" || p.type === providerType.value;
    return matchQuery && matchType;
  });
});

function isAlreadyLinked(providerId: string) {
  return alreadyLinked.value.has(providerId);
}

function toggle(providerId: string) {
  if (isAlreadyLinked(providerId)) return;

  const next = new Set(selectedIds.value);
  if (next.has(providerId)) next.delete(providerId);
  else next.add(providerId);
  selectedIds.value = next;
}

const selectedCount = computed(() => selectedIds.value.size);
const confirmDisabled = computed(() => selectedCount.value === 0);

function confirm() {
  const ids = Array.from(selectedIds.value).filter((id) => !alreadyLinked.value.has(id));
  if (!ids.length) return;
  emit("confirm", ids);
}
</script>

<style scoped>
.right{ text-align: right; }

.filters{
  display:grid;
  grid-template-columns: 1.2fr .8fr;
  gap: 12px;
  margin-bottom: 14px;
}
@media (max-width: 860px){
  .filters{ grid-template-columns: 1fr; }
}

.empty{
  text-align:center;
  padding: 18px;
  color: var(--muted);
}

.pill{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-weight: 900;
  font-size: 12px;
}

.pill--neutral{
  background: rgba(0,0,0,.05);
  color: var(--text);
}

/* teal “already linked” */
.pill--linked{
  background: rgba(31,109,122,.12);
  color: var(--teal);
}

/* gold “selected” */
.pill--selected{
  background: rgba(198,162,58,.22);
  color: #7a5c00;
}
</style>