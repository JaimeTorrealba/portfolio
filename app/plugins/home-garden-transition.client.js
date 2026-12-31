import { defineNuxtPlugin, useRouter } from '#imports'
import {
  isHomePath,
  isPagePath,
  playPageLeaveForHome,
  playHomeLeaveForPage,
  undoInterruptedLeave
} from '@/utils/homeGardenTransition.js'

// Holds each navigation between the home page and the Garden or the Demos (isPagePath)
// until its leave has played
// (utils/homeGardenTransition.js). The enters are started by the pages themselves, once
// they have mounted.
const isLeavingHomeForPage = (to, from) => isHomePath(from.path) && isPagePath(to.path)
const isLeavingPageForHome = (to, from) => isPagePath(from.path) && isHomePath(to.path)

// A second click while the leave plays starts a new navigation; it waits for the same
// leave instead of restarting it.
let leaveInFlight = null
const playLeaveOnce = (playLeave) =>
  (leaveInFlight ??= playLeave().finally(() => {
    leaveInFlight = null
  }))

export default defineNuxtPlugin(() => {
  useRouter().beforeEach(async (to, from) => {
    // The first navigation is the page load itself (from Vue Router's start location,
    // which also reads as "/"), not a trip.
    if (!from.matched.length) return
    if (isLeavingHomeForPage(to, from)) await playLeaveOnce(playHomeLeaveForPage)
    else if (isLeavingPageForHome(to, from)) await playLeaveOnce(playPageLeaveForHome)
    else undoInterruptedLeave(from.path)
  })
})
