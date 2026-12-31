<script setup>
import { computed, ref } from 'vue'
import { useI18n } from '#imports'
import { useReadingLanguage } from '@/composables/useReadingLanguage'

// The EN / ES switch, one round option in the settings menu (SettingsMenu.vue styles the
// button). Its accessible name starts with the visible "EN ES" (so voice control can
// target it), then says the current Reading language and what pressing it does. The
// status line confirms the switch to screen readers, in the new language.
const { t } = useI18n()
const { readingLanguage, setReadingLanguage } = useReadingLanguage()

const isReadingInSpanish = computed(() => readingLanguage.value === 'es')
const readingLanguageChangeAnnouncement = ref('')

const switchReadingLanguage = async () => {
  await setReadingLanguage(isReadingInSpanish.value ? 'en' : 'es')
  readingLanguageChangeAnnouncement.value = t('readingLanguage.changed')
}
</script>

<template>
  <div class="reading-language-toggle">
    <button type="button" class="reading-language-toggle__button" @click="switchReadingLanguage">
      <span class="reading-language-toggle__language" :class="{ 'is-current': !isReadingInSpanish }"
        >EN</span
      >
      <span class="reading-language-toggle__language" :class="{ 'is-current': isReadingInSpanish }"
        >ES</span
      >
      <span class="visually-hidden">. {{ t('readingLanguage.toggleLabel') }}</span>
    </button>
    <span class="visually-hidden" role="status">{{ readingLanguageChangeAnnouncement }}</span>
  </div>
</template>

<style scoped>
/* Two classes, to win over the menu's shared button rule (its `font: inherit`). */
.reading-language-toggle .reading-language-toggle__button {
  flex-direction: column;
  gap: 0.05rem;
  font-size: 0.65rem;
  line-height: 1;
  letter-spacing: 0.08em;
}

/* 0.7 keeps the inactive label above 4.5:1 on the glass button, even hovered over a lighter
   backdrop; the current one stays apart by being bold and fully white. */
.reading-language-toggle__language {
  opacity: 0.7;
}

.reading-language-toggle__language.is-current {
  opacity: 1;
  font-weight: 700;
}
</style>
