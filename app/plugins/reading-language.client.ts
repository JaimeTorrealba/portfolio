import { nextTick } from 'vue'
import { defineNuxtPlugin } from '#imports'
import { DEFAULT_READING_LANGUAGE, READING_LANGUAGE_PENDING_CLASS } from '#shared/readingLanguage'
import { readStoredReadingLanguage } from '@/composables/useReadingLanguage'

// Applies the stored Reading language once, after the first page has hydrated in English
// (changing it earlier would not match the prerendered HTML). Then opens the gate that the
// head script shut for returning Spanish readers (shared/readingLanguage.ts), after the
// Spanish copy has rendered. Later navigations keep the i18n locale, so the home page and
// the Garden always agree.
export default defineNuxtPlugin({
  name: 'reading-language',
  dependsOn: ['i18n:plugin'],
  setup(nuxtApp) {
    nuxtApp.hooks.hookOnce('app:suspense:resolve', async () => {
      try {
        await nuxtApp.$i18n.setLocale(readStoredReadingLanguage() ?? DEFAULT_READING_LANGUAGE)
        await nextTick()
      } finally {
        document.documentElement.classList.remove(READING_LANGUAGE_PENDING_CLASS)
      }
    })
  }
})
