<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { useHead, useI18n, useRoute } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { DEMOS_PAGE_PATH } from '#shared/demos'
import { playPageEnter } from '@/utils/framedPageTransition'
import { usePageVeilStyles } from '@/composables/usePageVeilStyles'
import FramedPageSettingsMenu from '@/components/common/FramedPageSettingsMenu.vue'
import CornerNav from '@/components/common/CornerNav.vue'

// Shared frame for the Demos list and each demo's page, with the settings menu at the top
// right (Reading language and cookies, like the Garden; the list adds Pause / Play for its
// background and carousel, a demo page doesn't). The list keeps the old demos site's
// look: the GridScan room behind the carousel, with a floating link home at the top left
// that mirrors the gear. A demo page is the demo itself, full window, with the same
// floating link at the top left going back to the list (its About button sits at the
// bottom right). Everything sits behind the reading-language gate, so a returning Spanish
// reader never sees it in English.
const route = useRoute()
// pages/demos/index.vue is the list; every other page under pages/demos/ is a demo.
const isOnDemoPage = computed(() => route.name !== 'demos')

const { t } = useI18n()

// The list's WebGL background, loaded only there and only in the browser, so demo pages
// don't download it.
const GridScan = defineAsyncComponent(() => import('@/components/demos/ui/grid-scan/GridScan.vue'))

// Placeholder heading for every demo page: the demo's title, visually hidden so it doesn't
// sit over the scene. Gives screen readers and search engines the page's <h1>.
// pages/demos/<slug>.vue is routed as `demos-<slug>`.
const demoHeading = computed(() => {
  const slug = String(route.name ?? '').replace(/^demos-/, '')
  return t(`demos.list.${slug}.title`)
})

// Tweakpane puts its panel at the top right, under the gear; on demo pages it moves down
// (see the style block). The class goes when the layout unmounts.
useHead({ bodyAttrs: { class: computed(() => (isOnDemoPage.value ? 'is-demo-page' : '')) } })

// The home ↔ Demos transition (utils/framedPageTransition.ts), as on the Garden. A demo
// page only fades: it holds full-window fixed layers, which a transform would move.
const { risingVeilStyle, fadingVeilStyle } = usePageVeilStyles()
onMounted(playPageEnter)
</script>

<template>
  <div class="demos">
    <div :class="READING_LANGUAGE_GATE_CLASS" :style="fadingVeilStyle">
      <FramedPageSettingsMenu :has-motion-option="!isOnDemoPage" />
    </div>
    <div v-if="isOnDemoPage" :class="READING_LANGUAGE_GATE_CLASS" :style="fadingVeilStyle">
      <main>
        <h1 class="visually-hidden">{{ demoHeading }}</h1>
        <slot />
      </main>
      <CornerNav :label="t('demos.navLabel')">
        <NuxtLink :to="DEMOS_PAGE_PATH"><span aria-hidden="true">← </span>{{ t('demos.backLink') }}</NuxtLink>
      </CornerNav>
    </div>
    <!-- The background and the Home link are fixed, so they sit outside the rising list:
         its transform would carry them along during the transition. -->
    <div v-else :class="READING_LANGUAGE_GATE_CLASS" :style="fadingVeilStyle">
      <ClientOnly>
        <GridScan
          class="demos__background"
          :parallax="0.15"
          :depth-fade="1"
          :cells="4"
          :points="false"
          :light-mode="false"
        />
      </ClientOnly>
      <CornerNav :label="t('demos.navLabel')">
        <NuxtLink to="/"><span aria-hidden="true">← </span>{{ t('common.homeLink') }}</NuxtLink>
      </CornerNav>
      <main class="demos__list" :style="risingVeilStyle">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* The palette the demo UI (components/demos/ui) was written against, mapped onto the
   site's colours. The slide-out panel is a <dialog> inside this element, so it inherits
   them too. */
.demos {
  --bg: var(--black);
  --text: #c8c8c8;
  --text-h: var(--white);
  --border: #2e2e2e;
  --accent: var(--white);
}

.demos__background {
  position: fixed;
  inset: 0;
  z-index: 0;
}

/* Centred over the background, as on the old demos site. The top padding keeps the heading
   clear of the floating Home link and gear. */
.demos__list {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100svh;
  max-width: 70rem;
  margin: 0 auto;
  padding: 4.5rem 1.5rem 4rem;
  line-height: 1.6;
  text-align: center;
}

</style>

<style>
/* Tweakpane's own panel (.tp-dfwv, appended to <body>) sits 8px from the top right, where
   the settings gear is; on demo pages it starts below the gear instead. */
body.is-demo-page .tp-dfwv {
  top: calc(1rem + 2.25rem + 0.75rem);
}
</style>
