<script setup>
import { computed } from 'vue'
import { useHead, useI18n } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { DEMOS_PAGE_PATH } from '#shared/demos'
import { useReadingLanguageHtmlLang } from '@/composables/useReadingLanguage'
import ReadingLanguageToggle from '@/components/common/ReadingLanguageToggle.vue'
import SettingsMenu from '@/components/common/SettingsMenu.vue'

// Shown for every error, most often an unknown URL. Deliberately plain: no scene and no
// loading screen, just the site's fonts and colours. Its text follows the Reading
// language, with the same settings menu (Reading language only) and the same gate as the
// Garden pages. It renders instead of app.vue, so it sets <html lang> itself.
const props = defineProps({
  error: { type: Object, required: true }
})

const { t } = useI18n()
useReadingLanguageHtmlLang()

const isPageNotFound = computed(() => props.error.status === 404)
const errorHeading = computed(() =>
  t(isPageNotFound.value ? 'error.pageNotFound' : 'error.somethingWentWrong')
)

useHead({
  title: errorHeading,
  meta: [{ name: 'robots', content: 'noindex' }]
})
</script>

<template>
  <div :class="['error-page', READING_LANGUAGE_GATE_CLASS]">
    <SettingsMenu :options="['readingLanguage']">
      <template #readingLanguage><ReadingLanguageToggle /></template>
    </SettingsMenu>
    <main class="error-page__main">
      <p class="error-page__status">{{ error.status }}</p>
      <h1 class="error-page__heading">{{ errorHeading }}</h1>
      <nav :aria-label="t('error.navLabel')">
        <ul class="error-page__links">
          <li>
            <NuxtLink to="/">{{ t('common.homeLink') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/garden">{{ t('common.gardenLink') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink :to="DEMOS_PAGE_PATH">{{ t('common.demosLink') }}</NuxtLink>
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
