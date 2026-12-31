<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import { definePageMeta, useI18n } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import { MAGIC_CARD_SCENE_COUNT } from '@/components/demos/magic-card/magic-card-entries'
import LoadingScreen from '@/components/demos/ui/LoadingScreen.vue'
import SlideOut from '@/components/demos/ui/SlideOut.vue'
import MagicCardAbout from '@/components/demos/magic-card/MagicCardAbout.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('magic-card')

const { t } = useI18n()

// The cards and their scenes need the browser and WebGPU, so they only load on the
// client. The loading screen is part of the page, so it covers it from the first paint
// until every scene has resolved.
const MagicCardStage = defineAsyncComponent(
  () => import('@/components/demos/magic-card/MagicCardStage.vue')
)
const scenesReady = ref(0)
</script>

<template>
  <ClientOnly><MagicCardStage @scene-ready="scenesReady++" /></ClientOnly>
  <SlideOut
    :title="t('demos.list.magic-card.title')"
    :label="t('demos.aboutLabel')"
    :close-label="t('demos.closeLabel')"
  >
    <MagicCardAbout />
  </SlideOut>
  <LoadingScreen
    :ready="scenesReady"
    :total="MAGIC_CARD_SCENE_COUNT"
    :title="t('demos.loading.title')"
    :unit="t('demos.loading.scenes')"
  />
</template>
