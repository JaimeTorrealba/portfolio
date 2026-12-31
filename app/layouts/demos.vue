<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useHead, useI18n, useRoute } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { DEMOS_PAGE_PATH } from '#shared/demos'
import { playPageEnter } from '@/utils/framedPageTransition'
import { usePageVeilStyles } from '@/composables/usePageVeilStyles'
import FramedPageSettingsMenu from '@/components/common/FramedPageSettingsMenu.vue'

// Shared frame for the Demos list and each demo's page, with the settings menu at the top
// right (Reading language and cookies, like the Garden). The list is framed like the Garden: the
// site's fonts and colours in a column, with a link home. A demo page is the demo itself,
// full window, with a link back to the list at the bottom left (its About button sits at
// the bottom right). Everything sits behind the reading-language gate, so a returning
// Spanish reader never sees it in English.
const route = useRoute()
// pages/demos/index.vue is the list; every other page under pages/demos/ is a demo.
const isOnDemoPage = computed(() => route.name !== 'demos')

const { t } = useI18n()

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
      <FramedPageSettingsMenu />
    </div>
    <div v-if="isOnDemoPage" :class="READING_LANGUAGE_GATE_CLASS" :style="fadingVeilStyle">
      <main>
        <h1 class="visually-hidden">{{ demoHeading }}</h1>
        <slot />
      </main>
      <NuxtLink class="demos__back-link" :to="DEMOS_PAGE_PATH">
        <span aria-hidden="true">← </span>{{ t('demos.backLink') }}
      </NuxtLink>
    </div>
    <div v-else :class="['demos__list', READING_LANGUAGE_GATE_CLASS]" :style="risingVeilStyle">
      <header class="demos__header">
        <nav :aria-label="t('demos.navLabel')">
          <NuxtLink class="demos__home-link" to="/">
            <span aria-hidden="true">← </span>{{ t('common.homeLink') }}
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

.demos__list {
  max-width: 70rem;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  line-height: 1.6;
}

.demos__header {
  margin-bottom: 2rem;
}

.demos__home-link {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

/* Mirrors the About button at the bottom right (SlideOut.vue): same pill, same colours. */
.demos__back-link {
  position: fixed;
  left: 16px;
  bottom: 16px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  height: 48px;
  /* Leaves the other half of the bottom edge to the About button; wraps on narrow phones. */
  max-width: calc(50vw - 24px);
  padding: 0 1.1rem;
  line-height: 1.15;
  border: 1px solid var(--border);
  border-radius: 24px;
  background: var(--bg);
  color: var(--text-h);
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
}

.demos__back-link:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>

<style>
/* Tweakpane's own panel (.tp-dfwv, appended to <body>) sits 8px from the top right, where
   the settings gear is; on demo pages it starts below the gear instead. */
body.is-demo-page .tp-dfwv {
  top: calc(1rem + 2.25rem + 0.75rem);
}
</style>
