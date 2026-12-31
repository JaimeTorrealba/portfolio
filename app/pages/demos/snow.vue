<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import DemoAboutPanel from '@/components/demos/ui/DemoAboutPanel.vue'
import SnowAbout from '@/components/demos/snow/SnowAbout.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('snow')

// The scene needs the browser and WebGPU, so it only loads on the client. The About panel
// is prerendered with the page.
const SnowStage = defineAsyncComponent(() => import('@/components/demos/snow/SnowStage.vue'))
</script>

<template>
  <ClientOnly><SnowStage /></ClientOnly>
  <DemoAboutPanel demo-id="snow"><SnowAbout /></DemoAboutPanel>
</template>
