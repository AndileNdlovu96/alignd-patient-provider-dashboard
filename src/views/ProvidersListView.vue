<template>
  <section class="page">
    <h1 class="h1">Providers</h1>
    <p class="subtle">Filter by provider type and review patient counts.</p>

    <div class="card">
      <div class="filters">
        <div class="field">
          <label class="label">Search</label>
          <input
            class="input"
            v-model="query"
            type="text"
            placeholder="Provider name..."
          />
        </div>

        <div class="field">
          <label class="label">Provider Type</label>
          <select class="select" v-model="providerType">
            <option value="All">All</option>
            <option v-for="t in providerTypes" :key="t" :value="t">
              {{ t }}
            </option>
          </select>
        </div>
      </div>

      <div class="tableWrap">
        <table class="table">
          <thead>
            <tr>
              <th>Provider</th>
              <th>Type</th>
              <th class="right">Patient Count</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filteredProviders" :key="p.id">
              <td class="strong">{{ p.name }}</td>
              <td>{{ p.type }}</td>
              <td class="right">
                <span class="badge">{{ p.patientCount }}</span>
              </td>
            </tr>

            <tr v-if="filteredProviders.length === 0">
              <td colspan="3" class="empty">No providers found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { usePatientsStore } from "../stores/patientsStore";

const store = usePatientsStore();

const query = ref("");
const providerType = ref<"All" | string>("All");

onMounted(async () => {
  // Ensure data is loaded when landing directly on /providers
  if (!store.patients.length || !store.providers.length || !store.bootstrapped) {
    await store.bootstrap();
  }
});

const providerTypes = computed(() => {
  // store getter returns ["All", ...] in the store; we want only real types here
  const all = store.providerTypes ?? ["All"];
  return all.filter((t) => t !== "All");
});

const filteredProviders = computed(() => {
  const q = query.value.trim().toLowerCase();

  return store.providers.filter((p) => {
    const matchQuery = !q || p.name.toLowerCase().includes(q);
    const matchType = providerType.value === "All" || p.type === providerType.value;
    return matchQuery && matchType;
  });
});
</script>

<style scoped>
.page {
  padding: 28px 0;
}

.filters {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 18px;
  margin-bottom: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label {
  font-weight: 700;
  font-size: 13px;
  opacity: 0.8;
}

.input,
.select {
  height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  padding: 0 14px;
  background: #fff;
}

.tableWrap {
  overflow: auto;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
}

th,
td {
  padding: 14px 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  text-align: left;
  font-size: 14px;
}

th {
  font-weight: 800;
  opacity: 0.8;
  background: rgba(0, 0, 0, 0.02);
}

.right {
  text-align: right;
}

.strong {
  font-weight: 800;
}

.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(15, 118, 110, 0.12);
  font-weight: 800;
}

.empty {
  text-align: center;
  padding: 22px;
  opacity: 0.7;
}

@media (max-width: 900px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>