<script setup lang="ts">
import { useI18n } from '#imports'
import { useAnalyticsConsent } from '@/composables/useAnalyticsConsent'

// The cookie option of the settings menu (SettingsMenu.vue styles the button): reopens the
// cookie banner, so taking consent back is as easy as giving it. The menu stays open, and
// the banner hands the focus back here once answered.
const { t } = useI18n()
const { openCookieBanner } = useAnalyticsConsent()
</script>

<template>
  <button type="button" :aria-label="t('cookies.settingsLabel')" @click="openCookieBanner">
    <svg
      aria-hidden="true"
      focusable="false"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
      <path d="M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01" />
    </svg>
  </button>
</template>
