<script setup>
import { computed, ref } from 'vue'
import { useReadingLanguage } from '@/composables/useReadingLanguage'

// Plain EN / ES switch at the top of the Garden pages and the 404 (position and styling
// get refined later). One button: its accessible name starts with the visible "EN / ES"
// (so voice control can target it), then says the current Reading language and what
// pressing it does. The status line confirms the switch to screen readers.
const { readingLanguage, uiStrings, setReadingLanguage } = useReadingLanguage()

const isReadingInSpanish = computed(() => readingLanguage.value === 'es')
const readingLanguageChangeAnnouncement = ref('')

const switchReadingLanguage = () => {
  setReadingLanguage(isReadingInSpanish.value ? 'en' : 'es')
  readingLanguageChangeAnnouncement.value = uiStrings.value.readingLanguageChanged
}
</script>

<template>
  <div class="reading-language-toggle">
    <button type="button" class="reading-language-toggle__button" @click="switchReadingLanguage">
      <span class="reading-language-toggle__language" :class="{ 'is-current': !isReadingInSpanish }"
        >EN</span
      >
      <span class="reading-language-toggle__separator">/</span>
      <span class="reading-language-toggle__language" :class="{ 'is-current': isReadingInSpanish }"
        >ES</span
      >
      <span class="visually-hidden">. {{ uiStrings.readingLanguageToggleLabel }}</span>
    </button>
    <span class="visually-hidden" role="status">{{ readingLanguageChangeAnnouncement }}</span>
  </div>
</template>

<style scoped>
.reading-language-toggle__button {
  padding: 0.25rem 0.5rem;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.reading-language-toggle__button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.reading-language-toggle__language {
  opacity: 0.55;
}

.reading-language-toggle__separator {
  opacity: 0.35;
}

.reading-language-toggle__language.is-current {
  opacity: 1;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
