<script setup>
import { computed, onMounted } from 'vue'
import { useI18n, useRoute } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useMainStore } from '@/stores'
import { playGardenEnter } from '@/utils/homeGardenTransition.js'
import ReadingLanguageToggle from '@/components/common/ReadingLanguageToggle.vue'
import SettingsMenu from '@/components/common/SettingsMenu.vue'

// Shared frame for the Garden list and the Entry pages: no loading screen and no scene,
// just the site's fonts and colours, and the settings menu at the top right (only the
// Reading language for now; the Theme option is ticket 14 in .scratch/digital-garden).
// Entry pages link back to the Garden and home; the list only needs home. The whole frame
// sits behind the reading-language gate, so a returning Spanish reader never sees it in
// English.
const route = useRoute()
const isOnEntryPage = computed(() => route.name === 'garden-slug')

const { t } = useI18n()

// The home ↔ Garden transition (utils/homeGardenTransition.js): the frame rises out of
// the #111 background on arrival from home and sinks back into it on the way there; with
// reduced motion it only fades. No style at rest, so a direct visit renders untouched.
const GARDEN_VEIL_DROP_PX = 12
const store = useMainStore()
const gardenVeilStyle = computed(() => {
  if (store.gardenVeil === 0) return undefined
  const gardenVeilDropPx = store.reducedMotion ? 0 : store.gardenVeil * GARDEN_VEIL_DROP_PX
  return { opacity: 1 - store.gardenVeil, transform: `translateY(${gardenVeilDropPx}px)` }
})
// The settings menu sits outside the frame: a transform makes the frame the box its fixed
// gear is placed in, so during the rise the gear would sit at the top right of the 70ch
// column and then jump to the corner. It only fades with the frame.
const settingsVeilStyle = computed(() =>
  store.gardenVeil === 0 ? undefined : { opacity: 1 - store.gardenVeil }
)
onMounted(playGardenEnter)
</script>

<template>
  <div>
    <div :class="READING_LANGUAGE_GATE_CLASS" :style="settingsVeilStyle">
      <SettingsMenu :options="['readingLanguage']">
        <template #readingLanguage><ReadingLanguageToggle /></template>
      </SettingsMenu>
    </div>
    <div :class="['garden', READING_LANGUAGE_GATE_CLASS]" :style="gardenVeilStyle">
      <header class="garden__header">
        <nav class="garden__nav" :aria-label="t('garden.navLabel')">
          <NuxtLink v-if="isOnEntryPage" to="/garden">
            <span aria-hidden="true">← </span>{{ t('common.gardenLink') }}
          </NuxtLink>
          <NuxtLink to="/">
            <span v-if="!isOnEntryPage" aria-hidden="true">← </span>{{ t('common.homeLink') }}
          </NuxtLink>
        </nav>
      </header>
      <main>
        <slot />
      </main>
    </div>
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
