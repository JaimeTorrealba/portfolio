<script setup>
import { defineAsyncComponent, onUnmounted, watch } from 'vue'
import { useMainStore } from '@/stores'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useHomePageHead } from '@/composables/useHomePageHead.js'
import { playFogClear } from '@/utils/homeGardenTransition.js'
import AccessibleContent from '@/components/AccessibleContent.vue'
import LoadingScreen from '@/components/common/LoadingScreen.vue'
import SoundToggle from '@/components/SoundToggle.vue'
import SoundPrompt from '@/components/SoundPrompt.vue'
import ReadingLanguageToggle from '@/components/common/ReadingLanguageToggle.vue'

// The page is prerendered, but the menu/cards and the WebGPU scene only make sense in a
// browser (GSAP SplitText, three/webgpu). Loading them async inside <ClientOnly> keeps
// their modules off the server entirely and out of the first JS chunk. The menu renders
// nothing until the scene has loaded anyway.
const Menu = defineAsyncComponent(() => import('@/components/theMenu.vue'))
const TheExperience = defineAsyncComponent(() => import('@/components/webgl/theExperience.vue'))

useHomePageHead()

// Leaving `/` unmounts the scene, so coming back builds it again and the loader has to
// wait for it again. The sound choice is kept for the session (see the store).
const store = useMainStore()
onUnmounted(store.resetSceneReveal)

// Back from the Garden, the rebuilt scene starts behind the dark fog; it clears as the
// loader lifts (utils/homeGardenTransition.js). A first visit has none, so nothing runs.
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
    <SoundToggle />
    <div :class="['home-reading-language', READING_LANGUAGE_GATE_CLASS]">
      <ReadingLanguageToggle />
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
/* Temporary spot for the EN / ES toggle, left of the sound button (SoundToggle.vue: 2.25rem
   wide, 1rem from the right) in the same glass style. Placement gets its own pass. */
.home-reading-language {
  position: fixed;
  top: 1rem;
  right: 3.75rem;
  z-index: 100;
  display: flex;
  align-items: center;
  height: 2.25rem;
  padding: 0 0.25rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 1.125rem;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  color: white;
}

/* The #111 cover the home page leaves for the Garden under (utils/homeGardenTransition.js).
   It also takes clicks, so nothing on the way out can be pressed. */
.home-garden-veil {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: #111;
}
</style>
