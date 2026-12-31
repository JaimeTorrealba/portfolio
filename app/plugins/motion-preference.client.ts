import { watch } from 'vue'
import { defineNuxtPlugin } from '#imports'
import { MOTION_REDUCED_CLASS } from '#shared/motionPreference'
import { useMainStore } from '@/stores'

// Keeps html.motion-reduced in step with store.reducedMotion, so the stylesheets follow
// the settings menu's Pause / Play option, the OS setting and the #debug pane alike. The
// head script (shared/motionPreference.ts) set it before first paint; this takes over.
export default defineNuxtPlugin({
  name: 'motion-preference',
  dependsOn: ['pinia'],
  setup() {
    const store = useMainStore()
    watch(
      () => store.reducedMotion,
      (isMotionReduced) => document.documentElement.classList.toggle(MOTION_REDUCED_CLASS, isMotionReduced),
      { immediate: true }
    )
  }
})
