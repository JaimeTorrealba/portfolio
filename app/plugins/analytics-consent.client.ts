import { defineNuxtPlugin } from '#imports'
import { readStoredAnalyticsConsent, useAnalyticsConsent } from '@/composables/useAnalyticsConsent'

// On every full page load: starts Google Analytics if the visitor accepted it before, and
// opens the cookie banner if they haven't answered yet (composables/useAnalyticsConsent.ts).
export default defineNuxtPlugin({
  name: 'analytics-consent',
  setup() {
    const { analyticsConsent, isCookieBannerOpen, startAnalytics } = useAnalyticsConsent()
    const storedConsent = readStoredAnalyticsConsent()
    analyticsConsent.value = storedConsent
    isCookieBannerOpen.value = storedConsent === null
    if (storedConsent === 'accepted') startAnalytics()
  }
})
