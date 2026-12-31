<script setup lang="ts">
import { computed } from 'vue'
import { useMounted } from '@vueuse/core'
import { useI18n } from '#imports'
import { useMainStore } from '@/stores'

// The Pause / Play option of the settings menu (SettingsMenu.vue styles the button). Pausing
// turns reduced motion on for the whole site: the home scene freezes, the Demos carousel
// stops drifting, the GridScan background stops scanning and CSS animations are cut
// (shared/motionPreference.ts). Its first state follows the OS setting; the choice is saved.
const { t } = useI18n()
const store = useMainStore()

// Framed pages are prerendered without knowing the visitor's motion setting, so the icon
// and label wait for the mount instead of mismatching the server's HTML.
const isMounted = useMounted()
const isMotionPaused = computed(() => isMounted.value && store.reducedMotion)

const toggleMotionPaused = () => {
  store.reducedMotion = !store.reducedMotion
}
</script>

<template>
  <button
    type="button"
    :aria-label="t(isMotionPaused ? 'motion.play' : 'motion.pause')"
    @click="toggleMotionPaused"
  >
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24">
      <path v-if="isMotionPaused" d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
      <path v-else d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
    </svg>
  </button>
</template>
