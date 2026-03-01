<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">A</div>
        <div class="brand-text">Alignd Dashboard</div>
      </div>

      <nav class="nav">
        <RouterLink class="nav-pill" to="/patients">Patients</RouterLink>
        <RouterLink class="nav-pill" to="/providers">Providers</RouterLink>
      </nav>
    </header>

    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";
</script>