<script setup>
import { defineAsyncComponent, onUnmounted, watch } from "vue";
import { useMainStore } from "@/stores";
import { useHomePageHead } from "@/composables/useHomePageHead.js";
import { playFogClear } from "@/utils/homeGardenTransition.js";
import AccessibleContent from "@/components/AccessibleContent.vue";
import LoadingScreen from "@/components/common/LoadingScreen.vue";
import SoundToggle from "@/components/SoundToggle.vue";
import SoundPrompt from "@/components/SoundPrompt.vue";

// The page is prerendered, but the menu/cards and the WebGPU scene only make sense in a
// browser (GSAP SplitText, three/webgpu). Loading them async inside <ClientOnly> keeps
// their modules off the server entirely and out of the first JS chunk. The menu renders
// nothing until the scene has loaded anyway.
const Menu = defineAsyncComponent(() => import("@/components/theMenu.vue"));
const TheExperience = defineAsyncComponent(() =>
  import("@/components/webgl/theExperience.vue")
);

useHomePageHead();

// Leaving `/` unmounts the scene, so coming back builds it again and the loader has to
// wait for it again. The sound choice is kept for the session (see the store).
const store = useMainStore();
onUnmounted(store.resetSceneReveal);

// Back from the Garden, the rebuilt scene starts behind the dark fog; it clears as the
// loader lifts (utils/homeGardenTransition.js). A first visit has none, so nothing runs.
watch(
  () => store.sceneRevealed,
  (isSceneRevealed) => {
    if (isSceneRevealed) playFogClear();
  }
);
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
  </ClientOnly>
  <div
    v-if="store.screenVeil > 0"
    class="home-garden-veil"
    :style="{ opacity: store.screenVeil }"
    aria-hidden="true"
  />
</template>

<style scoped>
/* The #111 cover the home page leaves for the Garden under (utils/homeGardenTransition.js).
   It also takes clicks, so nothing on the way out can be pressed. */
.home-garden-veil {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: #111;
}
</style>
