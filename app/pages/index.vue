<script setup>
import { computed, defineAsyncComponent, onUnmounted, watch } from 'vue'
import { useMainStore } from '@/stores'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useHomePageHead } from '@/composables/useHomePageHead'
import { useHomeAudio } from '@/composables/useHomeAudio'
import { playFogClear } from '@/utils/framedPageTransition'
import AccessibleContent from '@/components/AccessibleContent.vue'
import LoadingScreen from '@/components/common/LoadingScreen.vue'
import SoundToggle from '@/components/SoundToggle.vue'
import SoundPrompt from '@/components/SoundPrompt.vue'
import ReadingLanguageToggle from '@/components/common/ReadingLanguageToggle.vue'
import SettingsMenu from '@/components/common/SettingsMenu.vue'
import CookieSettingsOption from '@/components/common/CookieSettingsOption.vue'
import MotionSettingsOption from '@/components/common/MotionSettingsOption.vue'

// The page is prerendered, but the menu/cards and the WebGPU scene only make sense in a
// browser (GSAP SplitText, three/webgpu). Loading them async inside <ClientOnly> keeps
// their modules off the server entirely and out of the first JS chunk. The menu renders
// nothing until the scene has loaded anyway.
const Menu = defineAsyncComponent(() => import('@/components/theMenu.vue'))
const TheExperience = defineAsyncComponent(() => import('@/components/webgl/theExperience.vue'))

useHomePageHead()

// Leaving `/` unmounts the scene, so coming back builds it again and the loader has to
// wait for it again. The sound choice is kept (localStorage, see the store).
const store = useMainStore()
onUnmounted(store.resetSceneReveal)

// The walking sound and music: off while motion is paused, back with Play.
useHomeAudio()

// Reduced motion never plays the walking sound, so the menu has no sound option then
// (pausing with the motion option counts as reduced motion too). Motion goes last, so it
// stays straight below the gear when pausing takes the sound option away.
const homeSettingsOptions = computed(() =>
  store.reducedMotion
    ? ['readingLanguage', 'cookies', 'motion']
    : ['readingLanguage', 'sound', 'cookies', 'motion']
)

// Back from the Garden, the rebuilt scene starts behind the dark fog; it clears as the
// loader lifts (utils/framedPageTransition.ts). A first visit has none, so nothing runs.
watch(
  () => store.sceneRevealed,
  (isSceneRevealed) => {
    if (isSceneRevealed) playFogClear()
  }
)
</script>

<template>
  <AccessibleContent />
  <LoadingScreen />
  <ClientOnly>
    <SoundPrompt />
    <Menu />
    <Suspense>
      <TheExperience />
    </Suspense>
    <div :class="READING_LANGUAGE_GATE_CLASS">
      <SettingsMenu :options="homeSettingsOptions">
        <template #readingLanguage><ReadingLanguageToggle /></template>
        <template #sound><SoundToggle /></template>
        <template #motion><MotionSettingsOption /></template>
        <template #cookies><CookieSettingsOption /></template>
      </SettingsMenu>
    </div>
  </ClientOnly>
  <div
    v-if="store.screenVeil > 0"
    class="home-garden-veil"
    :style="{ opacity: store.screenVeil }"
    aria-hidden="true"
  />
</template>

<style scoped>
/* The #111 cover the home page leaves for the Garden under (utils/framedPageTransition.ts).
   It also takes clicks, so nothing on the way out can be pressed. */
.home-garden-veil {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: #111;
}
</style>
