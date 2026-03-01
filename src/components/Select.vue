<template>
  <label class="field">
    <span v-if="label" class="field-label">{{ label }}</span>
    <select class="select" :value="modelValue" @change="onChange">
      <option v-for="opt in options" :key="opt" :value="opt">{{ opt }}</option>
    </select>
  </label>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string;
  options: string[];
  label?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

function onChange(e: Event) {
  emit("update:modelValue", (e.target as HTMLSelectElement).value);
}
</script>