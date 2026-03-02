<template>
  <div class="app">
    <header class="header">
      <div class="header-pill">
        <RouterLink to="/" class="brand brand-link" title="Go to Home Page">
          <img class="brand-logo" src="./assets/Black-Logo.png" alt="Alignd" />
          
        </RouterLink>
        <div class="brand-title">Patient & Provider Management Dashboard</div>
        <!-- RIGHT: Top navigation -->
        <nav class="nav">
          <RouterLink
            to="/patients"
            class="nav-pill nav-pill--teal"
            :class="{ 'nav-pill--active': isActive('/patients') }"
          >
            Patients
          </RouterLink>

          <RouterLink
            to="/providers"
            class="nav-pill nav-pill--teal"
            :class="{ 'nav-pill--active': isActive('/providers') }"
          >
            Providers
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";

const route = useRoute();

function isActive(base: string) {
  // keep Patients highlighted for /patients AND /patients/:id
  if (base === "/patients") return route.path.startsWith("/patients");
  return route.path.startsWith(base);
}
</script>