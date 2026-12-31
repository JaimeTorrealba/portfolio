<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'
import DemoAboutPanel from '@/components/demos/ui/DemoAboutPanel.vue'
import MossAbout from '@/components/demos/moss/MossAbout.vue'

definePageMeta({ layout: 'demos' })
useDemoPageHead('moss')

// The scene needs the browser and WebGPU, so it only loads on the client. The About panel
// is prerendered with the page.
const MossStage = defineAsyncComponent(() => import('@/components/demos/moss/MossStage.vue'))
</script>

<template>
  <ClientOnly><MossStage /></ClientOnly>
  <DemoAboutPanel demo-id="moss"><MossAbout /></DemoAboutPanel>
</template>
