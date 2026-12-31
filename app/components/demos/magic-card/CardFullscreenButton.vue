<script setup lang="ts">
import { useI18n } from '#imports'

// The keyboard (and touch) way to take an expanded card's art full screen, which a mouse
// can also do with a double click on the art. Pinned to the top left of the screen, clear of
// the settings gear at the top right and of the centred card. Escape leaves full screen.
const emit = defineEmits<{ click: [] }>()

const { t } = useI18n()
</script>

<template>
  <button type="button" class="card-fullscreen-button" @click="emit('click')">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span>{{ t('demos.magicCard.card.fullscreen') }}</span>
  </button>
</template>

<style scoped>
.card-fullscreen-button {
  position: fixed;
  /* Below the floating "All demos" link at the top left (layouts/demos.vue). */
  top: calc(1rem + 2.25rem + 0.75rem);
  left: 1rem;
  /* Above the overlay (1) and the expanded card (2) in ShowcaseCard's stacking context. */
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 44px;
  padding: 0 1.1rem 0 0.85rem;
  border: 1px solid #5a3a1c;
  border-radius: 22px;
  background: #1e1208;
  color: #fffef0;
  font: inherit;
  cursor: pointer;
  animation: fullscreen-button-in 400ms ease-out;
}

.card-fullscreen-button:focus-visible {
  outline: 2px solid #fffef0;
  outline-offset: 2px;
}

@media (hover: hover) {
  .card-fullscreen-button:hover {
    background: #3a220d;
  }
}

/* Fades in with the overlay. */
@keyframes fullscreen-button-in {
  from {
    opacity: 0;
  }
}
</style>
