import { computed } from "vue";
import { useHead, useState } from "#imports";
import {
  DEFAULT_READING_LANGUAGE,
  HTML_LANG_BY_READING_LANGUAGE,
  READING_LANGUAGES,
  READING_LANGUAGE_STORAGE_KEY,
} from "#shared/readingLanguage";
import { GARDEN_UI_STRINGS } from "#shared/gardenUiStrings";

// localStorage can throw (blocked storage, some private modes). The Garden then stays in
// English and the choice lasts until the page is left.
const readStoredReadingLanguage = () => {
  try {
    const storedReadingLanguage = localStorage.getItem(READING_LANGUAGE_STORAGE_KEY);
    return READING_LANGUAGES.includes(storedReadingLanguage) ? storedReadingLanguage : null;
  } catch {
    return null;
  }
};

const storeReadingLanguage = (readingLanguage) => {
  try {
    localStorage.setItem(READING_LANGUAGE_STORAGE_KEY, readingLanguage);
  } catch {
    // Not kept for the next visit; the current one still switches.
  }
};

// The visitor's Reading language and the Garden's UI strings in it. The server and the
// first client render always use English (that is the prerendered copy); the
// reading-language plugin swaps in the stored choice once the page has hydrated.
export const useReadingLanguage = () => {
  const readingLanguage = useState("reading-language", () => DEFAULT_READING_LANGUAGE);
  const uiStrings = computed(() => GARDEN_UI_STRINGS[readingLanguage.value]);

  const setReadingLanguage = (nextReadingLanguage) => {
    readingLanguage.value = nextReadingLanguage;
    storeReadingLanguage(nextReadingLanguage);
  };

  const restoreStoredReadingLanguage = () => {
    readingLanguage.value = readStoredReadingLanguage() ?? DEFAULT_READING_LANGUAGE;
  };

  return { readingLanguage, uiStrings, setReadingLanguage, restoreStoredReadingLanguage };
};

// <html lang> follows the Reading language on the pages that have one (the Garden and the
// 404). Other pages keep the site default from nuxt.config.js.
export const useReadingLanguageHtmlLang = () => {
  const { readingLanguage } = useReadingLanguage();
  useHead({
    htmlAttrs: { lang: computed(() => HTML_LANG_BY_READING_LANGUAGE[readingLanguage.value]) },
  });
};
