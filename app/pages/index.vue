<script setup>
import { defineAsyncComponent, onUnmounted } from "vue";
import { useMainStore } from "@/stores";
import { useHomePageHead } from "@/composables/useHomePageHead.js";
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
</template>
