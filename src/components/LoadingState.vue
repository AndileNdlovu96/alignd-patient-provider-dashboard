<template>
  <div class="loading">
    <span class="spinner" aria-hidden="true"></span>
    <span>Loading…</span>
  </div>
</template>

<style scoped>
.loading{
  display:flex;
  align-items:center;
  justify-content:center;
  gap: 10px;
  padding: 22px;
  border-radius: 18px;
  background: rgba(255,255,255,.6);
  border: 1px solid rgba(0,0,0,.05);
  box-shadow: var(--shadow);
  font-weight: 800;
  color: var(--muted);
}

.spinner{
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 3px solid rgba(31,109,122,.15);
  border-top-color: var(--teal);
  animation: spin 0.9s linear infinite;
}

@keyframes spin{
  to { transform: rotate(360deg); }
}
</style>