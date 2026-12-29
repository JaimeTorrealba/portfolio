import { nextTick } from "vue";
import { defineNuxtPlugin } from "#imports";
import { READING_LANGUAGE_PENDING_CLASS } from "#shared/readingLanguage";
import { useReadingLanguage } from "@/composables/useReadingLanguage";

// Applies the stored Reading language once, after the first page has hydrated in English
// (changing it earlier would not match the prerendered HTML). Then opens the gate that the
// head script shut for returning Spanish readers (shared/readingLanguage.js), after the
// Spanish copy has rendered. Later navigations already have the choice in state.
export default defineNuxtPlugin((nuxtApp) => {
  const { restoreStoredReadingLanguage } = useReadingLanguage();

  nuxtApp.hooks.hookOnce("app:suspense:resolve", async () => {
    restoreStoredReadingLanguage();
    await nextTick();
    document.documentElement.classList.remove(READING_LANGUAGE_PENDING_CLASS);
  });
});
