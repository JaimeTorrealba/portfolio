<script setup>
import { computed, onMounted } from 'vue'
import { useI18n, useRoute } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { playPageEnter } from '@/utils/framedPageTransition'
import { usePageVeilStyles } from '@/composables/usePageVeilStyles'
import FramedPageSettingsMenu from '@/components/common/FramedPageSettingsMenu.vue'
import CornerNav from '@/components/common/CornerNav.vue'

// Shared frame for the Garden list and the Entry pages: no loading screen and no scene,
// just the site's fonts and colours, and the settings menu at the top right (the
// Reading language and cookies for now; the Theme option is ticket 14 in .scratch/digital-garden).
// Entry pages link back to the Garden and home; the list only needs home. Both float at the
// top left as glass pills (CornerNav.vue), like the Demos. The whole frame sits behind the
// reading-language gate, so a returning Spanish reader never sees it in English.
const route = useRoute()
const isOnEntryPage = computed(() => route.name === 'garden-slug')

const { t } = useI18n()

// The home ↔ Garden transition (utils/framedPageTransition.ts): the frame rises out of
// the #111 background on arrival from home and sinks back into it on the way there. The
// settings menu and the links sit outside the frame and only fade: a transform makes the
// frame the box their fixed elements are placed in, so during the rise they would sit at
// the corners of the 70ch column and then jump to the screen's.
const { risingVeilStyle, fadingVeilStyle } = usePageVeilStyles()
onMounted(playPageEnter)
</script>

<template>
  <div>
    <div :class="READING_LANGUAGE_GATE_CLASS" :style="fadingVeilStyle">
      <FramedPageSettingsMenu />
      <CornerNav :label="t('garden.navLabel')">
        <NuxtLink v-if="isOnEntryPage" to="/garden">
          <span aria-hidden="true">← </span>{{ t('common.gardenLink') }}
        </NuxtLink>
        <NuxtLink to="/">
          <span v-if="!isOnEntryPage" aria-hidden="true">← </span>{{ t('common.homeLink') }}
        </NuxtLink>
      </CornerNav>
    </div>
    <div :class="['garden', READING_LANGUAGE_GATE_CLASS]" :style="risingVeilStyle">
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
  /* The top padding keeps the content clear of the floating links and gear, about where it
     started below the old in-page header. */
  padding: 6.5rem 1.5rem 4rem;
  line-height: 1.6;
}
</style>
