<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import DemoAboutPanel from '@/components/demos/ui/DemoAboutPanel.vue'
import MagicCardAbout from '@/components/demos/magic-card/MagicCardAbout.vue'
import MagicCardStageFallback from '@/components/demos/magic-card/MagicCardStageFallback.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('magic-card')

// The cards and their scenes need the browser and WebGPU, so they only load on the
// client. Until then the parchment shows a placeholder for every card: prerendered as
// ClientOnly's fallback, and again while the stage's code downloads (without the
// loadingComponent the page would go blank in between). Each card then shows as soon as
// its own scene is ready.
const MagicCardStage = defineAsyncComponent({
  loader: () => import('@/components/demos/magic-card/MagicCardStage.vue'),
  loadingComponent: MagicCardStageFallback,
  delay: 0
})
</script>

<template>
  <ClientOnly>
    <MagicCardStage />
    <template #fallback><MagicCardStageFallback /></template>
  </ClientOnly>
  <DemoAboutPanel demo-id="magic-card"><MagicCardAbout /></DemoAboutPanel>
</template>
