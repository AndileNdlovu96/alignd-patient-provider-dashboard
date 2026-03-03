<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="modal-backdrop"
      @click.self="emitClose"
      role="presentation"
    >
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog'"
      >
        <header class="modal-header">
          <div class="modal-heading">
            <div v-if="title" class="modal-title">{{ title }}</div>
            <div v-if="description" class="modal-subtle">{{ description }}</div>
          </div>

          <button
            class="modal-icon-btn"
            type="button"
            aria-label="Close"
            @click="emitClose"
          >
            ✕
          </button>
        </header>

        <section class="modal-body">
          <slot />
        </section>

        <footer v-if="$slots.footer" class="modal-footer">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";

const props = withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    description?: string;
  }>(),
  { open: true }
);

const emit = defineEmits<{ (e: "close"): void }>();

function emitClose() {
  emit("close");
}

function onKeyDown(e: KeyboardEvent) {
  if (!props.open) return;
  if (e.key === "Escape") emitClose();
}

let previousOverflow = "";

onMounted(() => {
  window.addEventListener("keydown", onKeyDown);

  // lock background scroll while modal is open
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  document.body.style.overflow = previousOverflow;
});
</script>

<style scoped>
.modal-backdrop{
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0,0,0,.35);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
}

.modal{
  width: min(980px, 100%);
  max-height: calc(100vh - 36px);
  overflow: hidden;
  background: #fff;
  border-radius: 22px;
  box-shadow: 0 20px 60px rgba(0,0,0,.25);
  display: flex;
  flex-direction: column;
}

.modal-header{
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 18px 10px 18px;
  border-bottom: 1px solid rgba(0,0,0,.08);
}

.modal-heading{ display:flex; flex-direction:column; gap: 4px; }
.modal-title{ font-weight: 900; font-size: 16px; color: var(--text); }
.modal-subtle{ font-size: 13px; color: var(--muted); }

.modal-icon-btn{
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(0,0,0,.10);
  background: #fff;
  cursor: pointer;
  font-weight: 900;
}

.modal-body{
  padding: 14px 18px 18px 18px;
  overflow: auto;
}

.modal-footer{
  display:flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 18px 18px 18px;
  border-top: 1px solid rgba(0,0,0,.08);
}
</style>