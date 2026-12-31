<script setup lang="ts">
import { computed, defineAsyncComponent, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { definePageMeta, navigateTo, useI18n } from '#imports'
import { DEMOS_PAGE_PATH, demos } from '#shared/demos'
import { useEnglishPageHead } from '@/composables/useEnglishPageHead'
import { buildDemoCards } from '@/utils/demos/demoCards'
import DemoCardGrid from '@/components/demos/ui/DemoCardGrid.vue'

definePageMeta({ layout: 'demos' })
useEnglishPageHead({
  path: DEMOS_PAGE_PATH,
  title: 'Demos',
  // Moss is hidden for now (shared/demos.ts). With it back, the description was:
  // "Jaime Torrealba's real-time 3D demos: snow and moss growing on any model, Magic: The
  // Gathering cards with live 3D art, and hair rendering."
  description:
    "Jaime Torrealba's real-time 3D demos: snow settling on any model, Magic: The Gathering cards with live 3D art, and hair rendering.",
  ogType: 'website'
})

const { t } = useI18n()

const demoCards = computed(() =>
  buildDemoCards(demos, {
    getTitle: (slug) => t(`demos.list.${slug}.title`),
    getAlt: (title) => t('demos.cardAlt', { title })
  })
)

// From 768px wide the demos sit on a rotating carousel; below that, and in the prerendered
// HTML (so crawlers get a link to every demo), they are a plain grid of cards. The
// carousel only exists in the browser, loaded on demand.
const CircularCarousel = defineAsyncComponent(
  () => import('@/components/demos/ui/circular-carousel/CircularCarousel.vue')
)
const isWideScreen = useMediaQuery('(min-width: 768px)')

let frontIndex = 0
const trackFrontIndex = (index: number) => {
  frontIndex = index
}
// The carousel remounts at card 0 after a trip through the narrow layout.
watch(isWideScreen, () => trackFrontIndex(0))

// Clicking a card at the back only rotates it to the front (the carousel does that itself);
// clicking the front card, or pressing Enter, opens the demo.
const openDemoAtIndex = (_item: unknown, index: number) => {
  if (index !== frontIndex) return
  const demoCard = demoCards.value[index]
  if (demoCard) navigateTo(demoCard.path)
}
</script>

<template>
  <h1 class="demos-list__heading">{{ t('demos.heading') }}</h1>
  <p class="demos-list__intro">{{ t('demos.intro') }}</p>
  <DemoCardGrid class="demos-list__grid" :cards="demoCards" />
  <ClientOnly>
    <CircularCarousel
      v-if="isWideScreen"
      class="demos-list__carousel"
      :items="demoCards"
      preset="orbit"
      :card-width="260"
      :aspect-ratio="0.75"
      fade-color="var(--bg)"
      captions
      card-titles
      :on-change="trackFrontIndex"
      :on-item-click="openDemoAtIndex"
    />
  </ClientOnly>
</template>

<style scoped>
.demos-list__heading {
  font-size: clamp(2rem, 6vw, 3rem);
  margin-bottom: 0.75rem;
}

.demos-list__intro {
  max-width: 60ch;
  margin-bottom: 1.5rem;
  color: var(--text);
}

/* The layout centres the column (layouts/demos.vue); the cards take its full width. */
.demos-list__grid,
.demos-list__carousel {
  align-self: stretch;
}

.demos-list__carousel {
  height: min(70svh, 640px);
  min-height: 480px;
  color: var(--text-h);
}

/* The carousel takes over from 768px, once the page has loaded. */
@media (min-width: 768px) {
  .demos-list__grid {
    display: none;
  }
}
</style>
