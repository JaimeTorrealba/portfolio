import { useGtag, useNuxtApp, useState } from '#imports'

// The visitor's answer to the cookie banner. Google Analytics (nuxt-gtag, set to start
// manually in nuxt.config.ts) only loads after "Accept"; until then, and after "Reject",
// no analytics script runs and no cookie is set. The answer is kept in localStorage; the
// cookie option in the settings menu reopens the banner to change it.
export type AnalyticsConsent = 'accepted' | 'rejected'

const ANALYTICS_CONSENT_STORAGE_KEY = 'analytics-consent'

const isAnalyticsConsent = (value: string | null): value is AnalyticsConsent =>
  value === 'accepted' || value === 'rejected'

// localStorage can throw (blocked storage, some private modes). The banner then asks again
// on the next visit, and nothing loads until the visitor accepts.
export const readStoredAnalyticsConsent = (): AnalyticsConsent | null => {
  try {
    const storedConsent = localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY)
    return isAnalyticsConsent(storedConsent) ? storedConsent : null
  } catch {
    return null
  }
}

const storeAnalyticsConsent = (consent: AnalyticsConsent) => {
  try {
    localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, consent)
  } catch {
    // Not kept for the next visit; this one still follows the choice.
  }
}

// Google Analytics' own cookies (_ga, _ga_<id>), set on the site's top domain. Expiring
// them on every parent domain of the current host catches them wherever gtag put them.
const deleteAnalyticsCookies = () => {
  const cookieNames = document.cookie
    .split(';')
    .map((cookie) => cookie.split('=')[0]?.trim() ?? '')
    .filter((cookieName) => cookieName === '_ga' || cookieName.startsWith('_ga_'))
  const hostLabels = location.hostname.split('.')
  const domains = hostLabels.map((_, index) => hostLabels.slice(index).join('.'))
  for (const cookieName of cookieNames) {
    document.cookie = `${cookieName}=; Max-Age=0; path=/`
    for (const domain of domains) document.cookie = `${cookieName}=; Max-Age=0; path=/; domain=${domain}`
  }
}

export const useAnalyticsConsent = () => {
  // Client-only state: the server never knows the answer, so the banner renders in
  // <ClientOnly> and the plugin (plugins/analytics-consent.client.ts) fills these in.
  const analyticsConsent = useState<AnalyticsConsent | null>('analytics-consent', () => null)
  const isCookieBannerOpen = useState('cookie-banner-open', () => false)
  const nuxtApp = useNuxtApp()
  const { initialize, enableAnalytics, disableAnalytics } = useGtag()

  // initialize() adds the gtag script through useHead, which needs the Nuxt context a
  // click handler doesn't have.
  const startAnalytics = () => {
    enableAnalytics()
    nuxtApp.runWithContext(() => initialize())
  }

  const acceptAnalytics = () => {
    storeAnalyticsConsent('accepted')
    analyticsConsent.value = 'accepted'
    isCookieBannerOpen.value = false
    startAnalytics()
  }

  // After an earlier "Accept", the script is already on the page: it is told to stop
  // sending, and its cookies are removed.
  const rejectAnalytics = () => {
    const wasAccepted = analyticsConsent.value === 'accepted'
    storeAnalyticsConsent('rejected')
    analyticsConsent.value = 'rejected'
    isCookieBannerOpen.value = false
    if (wasAccepted) disableAnalytics()
    deleteAnalyticsCookies()
  }

  const openCookieBanner = () => {
    isCookieBannerOpen.value = true
  }

  return {
    analyticsConsent,
    isCookieBannerOpen,
    startAnalytics,
    acceptAnalytics,
    rejectAnalytics,
    openCookieBanner
  }
}
