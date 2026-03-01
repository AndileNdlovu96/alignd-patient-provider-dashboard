<template>
  <label class="field">
    <span v-if="label" class="field-label">{{ label }}</span>
    <input class="input" :placeholder="placeholder" :value="modelValue" @input="onInput" />
  </label>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string;
  label?: string;
  placeholder?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

function onInput(e: Event) {
  emit("update:modelValue", (e.target as HTMLInputElement).value);
}
</script>