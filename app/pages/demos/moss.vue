<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta, useI18n } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import SlideOut from '@/components/demos/ui/SlideOut.vue'
import MossAbout from '@/components/demos/moss/MossAbout.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('moss')

const { t } = useI18n()

// The scene needs the browser and WebGPU, so it only loads on the client. The About panel
// is prerendered with the page.
const MossStage = defineAsyncComponent(() => import('@/components/demos/moss/MossStage.vue'))
</script>

<template>
  <ClientOnly><MossStage /></ClientOnly>
  <SlideOut
    :title="t('demos.list.moss.title')"
    :label="t('demos.aboutLabel')"
    :close-label="t('demos.closeLabel')"
  >
    <MossAbout />
  </SlideOut>
</template>
