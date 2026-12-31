<script setup lang="ts">
// SlideOut's floating info button: an icon and a visible label, pinned bottom right.
defineProps<{ label: string }>()

const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <button type="button" class="slide-out-trigger" aria-haspopup="dialog" @click="emit('click')">
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8" />
      <line x1="12" y1="11" x2="12" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="12" cy="7.5" r="1.25" fill="currentColor" />
    </svg>
    <span>{{ label }}</span>
  </button>
</template>

<style scoped>
.slide-out-trigger {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 48px;
  /* Shares the bottom edge with the "All demos" link (layouts/demos.vue): on a narrow
     phone both labels wrap to two lines inside the pill instead of overlapping. */
  max-width: calc(50vw - 24px);
  padding: 0 1.1rem 0 0.8rem;
  border: 1px solid var(--border);
  border-radius: 24px;
  font: inherit;
  line-height: 1.15;
  text-align: left;
  background: var(--bg);
  color: var(--text-h);
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
  cursor: pointer;
  transition:
    transform 75ms ease-out,
    color 75ms ease-out;
}

/* Keeps the icon whole when the label wraps. */
.slide-out-trigger svg {
  flex: none;
}

.slide-out-trigger:hover {
  transform: scale(1.08);
  color: var(--accent);
}

.slide-out-trigger:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
