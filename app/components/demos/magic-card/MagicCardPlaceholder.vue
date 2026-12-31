<script setup lang="ts">
import { useI18n } from '#imports'

// Holds a card's place on the parchment while its scene loads: a card-sized slot in the
// loading brown, with the card's name pulsing slowly. Sized off --card-w like the real card
// (MagicCardBackdrop.vue sets it), so the row doesn't move when the card replaces it.
defineProps<{ name: string }>()

const { t } = useI18n()
</script>

<template>
  <div class="magic-card-placeholder">
    <p class="magic-card-placeholder__name">{{ t('demos.magicCard.card.loading', { name }) }}</p>
  </div>
</template>

<style scoped>
.magic-card-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--card-w);
  aspect-ratio: 63 / 88;
  padding: calc(var(--card-w) * 0.08);
  box-sizing: border-box;
  /* Real cards have a 3 mm corner on a 63 mm width. */
  border-radius: calc(var(--card-w) * 0.047);
  background: radial-gradient(circle at center, #5a3a1c, #1e1208);
  box-shadow: 0 1px 5px #00000099;
  color: #fffef0;
}

.magic-card-placeholder__name {
  margin: 0;
  font-family: 'Almendra', Georgia, serif;
  font-size: calc(var(--card-w) * 0.075);
  font-weight: 700;
  line-height: 1.2;
  text-align: center;
  animation: placeholder-pulse 1.6s ease-in-out infinite alternate;
}

/* Under reduced motion, base.css cuts this to one instant run, so the name rests at full
   opacity. */
@keyframes placeholder-pulse {
  from {
    opacity: 0.5;
  }
}
</style>
