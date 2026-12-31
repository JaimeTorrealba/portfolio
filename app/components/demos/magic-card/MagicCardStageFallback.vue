<script setup lang="ts">
import MagicCardBackdrop from './MagicCardBackdrop.vue'
import MagicCardPlaceholder from './MagicCardPlaceholder.vue'
import { MAGIC_CARD_ENTRIES } from './MagicCardEntries'

// What the Magic Card page shows before MagicCardStage.vue has loaded: the parchment with a
// placeholder for every card. Prerendered with the page, and shown again while the stage's
// code downloads, so the page never goes blank. Each card's own placeholder (in
// ShowcaseCard.vue) then takes over and looks the same.
</script>

<template>
  <MagicCardBackdrop>
    <MagicCardPlaceholder v-for="entry in MAGIC_CARD_ENTRIES" :key="entry.id" :name="entry.card.name" />
  </MagicCardBackdrop>
</template>
