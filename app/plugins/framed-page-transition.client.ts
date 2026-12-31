import type { RouteLocationNormalized } from 'vue-router'
import { defineNuxtPlugin, useError, useRouter } from '#imports'
import {
  isHomePath,
  isPagePath,
  playPageLeaveForHome,
  playHomeLeaveForPage,
  undoInterruptedLeave
} from '@/utils/framedPageTransition'

// Holds each navigation between the home page and the Garden or the Demos (isPagePath)
// until its leave has played (utils/framedPageTransition.ts). The enters are started by
// the pages themselves, once they have mounted.
const isLeavingHomeForPage = (to: RouteLocationNormalized, from: RouteLocationNormalized) => isHomePath(from.path) && isPagePath(to.path)
const isLeavingPageForHome = (to: RouteLocationNormalized, from: RouteLocationNormalized) => isPagePath(from.path) && isHomePath(to.path)

// A second click while the leave plays starts a new navigation; it waits for the same
// leave instead of restarting it.
let leaveInFlight: Promise<void> | null = null
const playLeaveOnce = (playLeave: () => Promise<void>) =>
  (leaveInFlight ??= playLeave().finally(() => {
    leaveInFlight = null
  }))

export default defineNuxtPlugin(() => {
  const pageError = useError()

  useRouter().beforeEach(async (to, from) => {
    // The first navigation is the page load itself (from Vue Router's start location,
    // which also reads as "/"), not a trip.
    if (!from.matched.length) return
    // A 404 at /garden/<unknown> matches the Note page's route but shows error.vue, which
    // has no frame to fade, so leaving it plays nothing (ticket 08).
    if (pageError.value) return
    if (isLeavingHomeForPage(to, from)) await playLeaveOnce(playHomeLeaveForPage)
    else if (isLeavingPageForHome(to, from)) await playLeaveOnce(playPageLeaveForHome)
    else undoInterruptedLeave(from.path)
  })
})
