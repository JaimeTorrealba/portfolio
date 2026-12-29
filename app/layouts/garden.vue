<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "#imports";
import { READING_LANGUAGE_GATE_CLASS } from "#shared/readingLanguage";
import { useReadingLanguage, useReadingLanguageHtmlLang } from "@/composables/useReadingLanguage";
import { useMainStore } from "@/stores";
import { playGardenEnter } from "@/utils/homeGardenTransition.js";
import ReadingLanguageToggle from "@/components/garden/ReadingLanguageToggle.vue";

// Shared frame for the Garden list and the Note pages: no loading screen and no scene,
// just the site's fonts and colours, and the Reading language toggle. Note pages link
// back to the Garden and home; the list only needs home. The whole frame sits behind the
// reading-language gate, so a returning Spanish reader never sees it in English.
const route = useRoute();
const isOnNotePage = computed(() => route.name === "garden-slug");

const { uiStrings } = useReadingLanguage();
useReadingLanguageHtmlLang();

// The home ↔ Garden transition (utils/homeGardenTransition.js): the frame rises out of
// the #111 background on arrival from home and sinks back into it on the way there; with
// reduced motion it only fades. No style at rest, so a direct visit renders untouched.
const GARDEN_VEIL_DROP_PX = 12;
const store = useMainStore();
const gardenVeilStyle = computed(() => {
  if (store.gardenVeil === 0) return undefined;
  const gardenVeilDropPx = store.reducedMotion ? 0 : store.gardenVeil * GARDEN_VEIL_DROP_PX;
  return { opacity: 1 - store.gardenVeil, transform: `translateY(${gardenVeilDropPx}px)` };
});
onMounted(playGardenEnter);
</script>

<template>
  <div :class="['garden', READING_LANGUAGE_GATE_CLASS]" :style="gardenVeilStyle">
    <header class="garden__header">
      <nav class="garden__nav" :aria-label="uiStrings.gardenNavLabel">
        <NuxtLink v-if="isOnNotePage" to="/garden">
          <span aria-hidden="true">← </span>{{ uiStrings.gardenLink }}
        </NuxtLink>
        <NuxtLink to="/">
          <span v-if="!isOnNotePage" aria-hidden="true">← </span>{{ uiStrings.homeLink }}
        </NuxtLink>
      </nav>
      <ReadingLanguageToggle />
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.garden {
  max-width: 70ch;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  line-height: 1.6;
}

.garden__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  margin-bottom: 3rem;
}

.garden__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
}

.garden__nav a {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
