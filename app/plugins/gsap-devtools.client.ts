import { defineNuxtPlugin, useRouter } from '#imports'
import { gsap } from 'gsap'
import { buildLegTimeline, isPagePath, isHomePath } from '@/utils/framedPageTransition'
import { TRANSITION_LEGS, type TransitionLeg } from '@/utils/framedPageTransitionLegs'

// Dev only, behind the #debug hash (like the Tweakpane in debug-pane.client.ts): GSDevTools
// with a paused preview of the home ↔ Garden transition legs that play on the current
// page, in story order, built from TRANSITION_LEGS (the steps the real transition plays),
// so they can be scrubbed and retimed without navigating. Pick a leg in the GSDevTools
// menu to loop just that one; scrubbing writes its store veils. The panel is rebuilt for
// the new page after each navigation.
//
// On the home page: the home leaves (the fog covers the view, the menu leaves, the fog
// darkens to #111, then the cover), a pause standing in for the time on the Garden, the
// cover lifts on the dark fog the scene comes back behind, and the fog clears. On the
// Garden: it enters, then leaves.
const DEVTOOLS_ID = 'home-garden-transition'
// Above the home page's #111 cover (z-index 1000 in pages/index.vue).
const DEVTOOLS_Z_INDEX = 10000

// Preview only. On the real return trip the home page is built afresh (no cover, menu
// back) behind the loader; here the cover just holds, then lifts at once on the dark fog,
// and the menu comes back.
const GARDEN_VISIT_SECONDS = 0.5
const GARDEN_VISIT: TransitionLeg = {
  id: '(on the Garden: cover held, then lifted)',
  steps: [
    { veil: 'screenVeil', from: 1, to: 0, at: GARDEN_VISIT_SECONDS, duration: 0 },
    { flag: 'isLeavingHome', value: false, at: GARDEN_VISIT_SECONDS }
  ]
}

const getPreviewLegs = (path: string): TransitionLeg[] => {
  if (isHomePath(path)) {
    return [TRANSITION_LEGS.homeLeaveForPage, GARDEN_VISIT, TRANSITION_LEGS.fogClear]
  }
  if (isPagePath(path)) return [TRANSITION_LEGS.pageEnter, TRANSITION_LEGS.pageLeaveForHome]
  return []
}

const buildTransitionPreview = (previewLegs: TransitionLeg[]) => {
  const preview = gsap.timeline({ id: 'Home ↔ Garden transition', paused: true })
  previewLegs.forEach((leg) => {
    preview.add(buildLegTimeline(leg, { isPreview: true }).paused(false))
  })
  return preview
}

export default defineNuxtPlugin(async () => {
  if (!import.meta.dev || !window.location.href.includes('#debug')) return
  const { GSDevTools } = await import('gsap/GSDevTools')
  gsap.registerPlugin(GSDevTools)

  let devTools: GSDevTools | null = null
  let preview: gsap.core.Timeline | null = null
  const showPreviewFor = (path: string) => {
    devTools?.kill()
    preview?.kill()
    devTools = preview = null
    const previewLegs = getPreviewLegs(path)
    if (!previewLegs.length) return
    preview = buildTransitionPreview(previewLegs)
    devTools = GSDevTools.create({
      id: DEVTOOLS_ID,
      animation: preview,
      globalSync: false,
      paused: true,
      css: { zIndex: DEVTOOLS_Z_INDEX }
    })
  }

  const router = useRouter()
  await router.isReady()
  showPreviewFor(router.currentRoute.value.path)
  router.afterEach((to, from) => {
    if (to.path !== from.path) showPreviewFor(to.path)
  })
})
