<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'
import { useI18n } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useAnalyticsConsent } from '@/composables/useAnalyticsConsent'

// Asks once whether Google Analytics may set its cookies; Accept and Reject look the same,
// so neither is the easy way out. Not modal: the page stays usable while it is open, and
// without an answer nothing loads. Rendered in <ClientOnly> (app.vue, error.vue): only the
// browser knows the stored answer. The cookie option in the settings menu reopens it.
const { t } = useI18n()
const { analyticsConsent, isCookieBannerOpen, acceptAnalytics, rejectAnalytics } = useAnalyticsConsent()

// A first visit's banner leaves the focus alone. Reopened from the settings menu, it takes
// the focus, and gives it back to the menu option once answered (or closed with Escape).
const acceptButton = useTemplateRef<HTMLButtonElement>('accept-button')
let focusBeforeReopening: HTMLElement | null = null

watch(isCookieBannerOpen, async (isOpen) => {
  if (!isOpen || analyticsConsent.value === null) return
  focusBeforeReopening = document.activeElement as HTMLElement | null
  await nextTick()
  acceptButton.value?.focus()
})

const restoreFocus = () => {
  focusBeforeReopening?.focus()
  focusBeforeReopening = null
}

const answerCookieBanner = (answer: () => void) => {
  answer()
  restoreFocus()
}

// Escape only closes a reopened banner, which already has an answer to keep.
const closeReopenedBanner = () => {
  if (analyticsConsent.value === null) return
  isCookieBannerOpen.value = false
  restoreFocus()
}
</script>

<template>
  <div v-if="isCookieBannerOpen" :class="READING_LANGUAGE_GATE_CLASS">
    <section class="cookie-banner" :aria-label="t('cookies.label')" @keydown.esc="closeReopenedBanner">
      <p class="cookie-banner__message">{{ t('cookies.message') }}</p>
      <div class="cookie-banner__actions">
        <button
          ref="accept-button"
          type="button"
          class="cookie-banner__button"
          @click="answerCookieBanner(acceptAnalytics)"
        >
          {{ t('cookies.accept') }}
        </button>
        <button type="button" class="cookie-banner__button" @click="answerCookieBanner(rejectAnalytics)">
          {{ t('cookies.reject') }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Bottom centre, above every page's own layers (the settings gear is at 100). */
.cookie-banner {
  position: fixed;
  bottom: 16px;
  left: 50%;
  z-index: 200;
  translate: -50% 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  width: min(36rem, 100vw - 32px);
  padding: 1rem 1.25rem;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  background: rgba(17, 17, 17, 0.92);
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
  color: white;
  font-size: 0.95rem;
  line-height: 1.45;
  animation: cookie-banner-in 300ms ease-out;
}

.cookie-banner__message {
  flex: 1 1 16rem;
  margin: 0;
}

.cookie-banner__actions {
  display: flex;
  flex: 1 1 auto;
  gap: 0.5rem;
}

.cookie-banner__button {
  flex: 1;
  min-height: 44px;
  padding: 0 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.08);
  color: white;
  font: inherit;
  cursor: pointer;
  transition: background 0.2s;
}

.cookie-banner__button:hover {
  background: rgba(255, 255, 255, 0.18);
}

.cookie-banner__button:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}

/* Rises a little into place; base.css cuts it under reduced motion. */
@keyframes cookie-banner-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
</style>
