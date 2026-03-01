<template>
  <span class="badge" :class="variantClass"><slot /></span>
</template>

<script setup lang="ts">
import { computed } from "vue";

type Variant = "primary" | "success" | "danger" | "gold";

const props = withDefaults(defineProps<{ variant?: Variant }>(), {
  variant: "primary"
});

const variantClass = computed(() => `badge--${props.variant}`);
</script>