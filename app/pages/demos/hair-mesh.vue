<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'

definePageMeta({ layout: 'demos' })
useDemoPageHead('hair-mesh')

// A standalone WebGL2 app that needs the browser, so it only loads on the client.
const HairMesh = defineAsyncComponent(() => import('@/components/demos/hair-mesh/HairMeshDemo.vue'))
</script>

<template>
  <ClientOnly><HairMesh /></ClientOnly>
</template>
