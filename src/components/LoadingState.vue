<template>
  <div class="loading">
    <div class="spinner" aria-hidden="true"></div>
    <div>{{ label ?? "Loading…" }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label?: string }>();
</script>