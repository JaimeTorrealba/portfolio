<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta, useI18n } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import SlideOut from '@/components/demos/ui/SlideOut.vue'
import SnowAbout from '@/components/demos/snow/SnowAbout.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('snow')

const { t } = useI18n()

// The scene needs the browser and WebGPU, so it only loads on the client. The About panel
// is prerendered with the page.
const SnowStage = defineAsyncComponent(() => import('@/components/demos/snow/SnowStage.vue'))
</script>

<template>
  <ClientOnly><SnowStage /></ClientOnly>
  <SlideOut
    :title="t('demos.list.snow.title')"
    :label="t('demos.aboutLabel')"
    :close-label="t('demos.closeLabel')"
  >
    <SnowAbout />
  </SlideOut>
</template>
