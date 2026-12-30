<script setup>
import { computed } from 'vue'
import { useHead } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useReadingLanguage, useReadingLanguageHtmlLang } from '@/composables/useReadingLanguage'
import ReadingLanguageToggle from '@/components/garden/ReadingLanguageToggle.vue'

// Shown for every error, most often an unknown URL. Deliberately plain: no scene and no
// loading screen, just the site's fonts and colours. Its text follows the Garden's
// Reading language, with the same toggle and the same gate as the Garden pages.
const props = defineProps({
  error: { type: Object, required: true }
})

const { uiStrings } = useReadingLanguage()
useReadingLanguageHtmlLang()

const isPageNotFound = computed(() => props.error.status === 404)
const errorHeading = computed(() =>
  isPageNotFound.value ? uiStrings.value.pageNotFound : uiStrings.value.somethingWentWrong
)

useHead({
  title: errorHeading,
  meta: [{ name: 'robots', content: 'noindex' }]
})
</script>

<template>
  <div :class="['error-page', READING_LANGUAGE_GATE_CLASS]">
    <header class="error-page__header">
      <ReadingLanguageToggle />
    </header>
    <main class="error-page__main">
      <p class="error-page__status">{{ error.status }}</p>
      <h1 class="error-page__heading">{{ errorHeading }}</h1>
      <nav :aria-label="uiStrings.errorNavLabel">
        <ul class="error-page__links">
          <li>
            <NuxtLink to="/">{{ uiStrings.homeLink }}</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/garden">{{ uiStrings.gardenLink }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: grid;
  grid-template-rows: auto 1fr;
  padding: 1.5rem;
}

.error-page__header {
  display: flex;
  justify-content: flex-end;
}

.error-page__main {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 1rem;
  text-align: center;
}

.error-page__status {
  opacity: 0.6;
  letter-spacing: 0.1em;
}

.error-page__heading {
  font-size: clamp(2rem, 6vw, 3.5rem);
  overflow-wrap: anywhere;
}

.error-page__links {
  display: flex;
  gap: 1.5rem;
}

.error-page__links a {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
