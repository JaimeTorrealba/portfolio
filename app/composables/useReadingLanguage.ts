import { computed } from 'vue'
import { useHead, useI18n } from '#imports'
import {
  HTML_LANG_BY_READING_LANGUAGE,
  READING_LANGUAGES,
  READING_LANGUAGE_STORAGE_KEY,
  type ReadingLanguage
} from '#shared/readingLanguage'

const isReadingLanguage = (value: string | null): value is ReadingLanguage =>
  (READING_LANGUAGES as readonly (string | null)[]).includes(value)

// localStorage can throw (blocked storage, some private modes). The site then stays in
// English and the choice lasts until the page is left.
export const readStoredReadingLanguage = (): ReadingLanguage | null => {
  try {
    const storedReadingLanguage = localStorage.getItem(READING_LANGUAGE_STORAGE_KEY)
    return isReadingLanguage(storedReadingLanguage) ? storedReadingLanguage : null
  } catch {
    return null
  }
}

const storeReadingLanguage = (readingLanguage: ReadingLanguage) => {
  try {
    localStorage.setItem(READING_LANGUAGE_STORAGE_KEY, readingLanguage)
  } catch {
    // Not kept for the next visit; the current one still switches.
  }
}

// The visitor's Reading language: @nuxtjs/i18n's locale, kept in localStorage so the
// choice follows the visitor between the home page and the Garden, and to later visits.
// The server and the first client render always use English (the prerendered copy); the
// reading-language plugin applies the stored choice once the page has hydrated.
export const useReadingLanguage = () => {
  const { locale, setLocale } = useI18n()

  const setReadingLanguage = async (nextReadingLanguage: ReadingLanguage) => {
    storeReadingLanguage(nextReadingLanguage)
    await setLocale(nextReadingLanguage)
  }

  return { readingLanguage: locale, setReadingLanguage }
}

// <html lang> follows the Reading language. Called by app.vue, and by error.vue, which
// renders instead of app.vue.
export const useReadingLanguageHtmlLang = () => {
  const { readingLanguage } = useReadingLanguage()
  useHead({
    htmlAttrs: { lang: computed(() => HTML_LANG_BY_READING_LANGUAGE[readingLanguage.value]) }
  })
}
