<script setup lang="ts">
import { useI18n } from '#imports'
import SlideOut from './SlideOut.vue'

// The About slide-out every demo page shows, titled from the demo's entry in the
// demos.list messages. The panel's body is the demo's own About component.
const props = defineProps<{ demoId: string }>()

const { t } = useI18n()
</script>

<template>
  <SlideOut
    :title="t(`demos.list.${props.demoId}.title`)"
    :label="t('demos.aboutLabel')"
    :close-label="t('demos.closeLabel')"
  >
    <slot />
  </SlideOut>
</template>
