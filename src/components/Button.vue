<template>
  <button class="btn" :class="`btn--${variant}`" :disabled="disabled" @click="$emit('click')">
    <slot />
  </button>
</template>

<script setup lang="ts">
type Variant = "primary" | "ghost" | "gold";

withDefaults(
  defineProps<{
    variant?: Variant;
    disabled?: boolean;
  }>(),
  { variant: "ghost" }
);

defineEmits<{ (e: "click"): void }>();
</script>