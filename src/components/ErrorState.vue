<template>
  <div class="empty" style="background: rgba(220,38,38,.08);">
    <div class="empty-title">Something went wrong</div>
    <div class="empty-desc">{{ message }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string }>();
</script>