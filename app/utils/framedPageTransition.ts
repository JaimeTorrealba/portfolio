import { gsap } from 'gsap'
import { useMainStore } from '@/stores'
import { prefersReducedMotion } from '@/utils/motion'
import { isDemosPath } from '#shared/demos'
import {
  TRANSITION_LEGS,
  type FlagStep,
  type TransitionLeg,
  type TransitionStep,
  type VeilName,
  type VeilStep
} from '@/utils/framedPageTransitionLegs'

// The home ↔ Garden transition, run by the router guard in
// plugins/framed-page-transition.client.ts. The Demos pages (/demos and each demo) play
// the same legs as the Garden: below, "the Garden" stands for any of these framed pages,
// and pageVeil fades whichever frame is mounted (layouts/garden.vue, layouts/demos.vue).
// The scene is always destroyed on the Garden, so each direction is a leave, then the
// route change, then an enter on the other side.
// Every leg is a GSAP timeline of tweens on the store's 0..1 veils (stores/index.ts);
// the components render them. The dev preview in plugins/gsap-devtools.client.ts builds
// the same timelines, so GSDevTools scrubs the real timings.
//
// The legs themselves (steps and timings) are in utils/framedPageTransitionLegs.ts.

// Reduced motion (or no scene yet): no fog and no movement, every step a short
// cross-fade through #111.
const PLAIN_STEP_TIMING = { at: 0, duration: 0.2, ease: 'none' }

const toPlainSteps = (steps: TransitionStep[]): TransitionStep[] =>
  steps
    .filter((step) => !step.isMotion)
    .map((step) => (step.flag ? { ...step, at: 0 } : { ...step, ...PLAIN_STEP_TIMING }))

// Each step tweens a stand-in number and writes it to the store, so GSAP never tags the
// store itself with its bookkeeping.
const addVeilStep = (
  timeline: gsap.core.Timeline,
  { veil, from = 0, to, at, duration, ease }: VeilStep,
  isPreview: boolean
) => {
  const store = useMainStore()
  const veilProxy = { value: isPreview ? from : store[veil] }
  const writeVeil = () => {
    store[veil] = veilProxy.value
  }
  timeline.fromTo(
    veilProxy,
    { value: veilProxy.value },
    { value: to, duration, ease, immediateRender: false, onUpdate: writeVeil },
    at
  )
}

// A zero-length tween rather than a call: it renders its end state going forward and its
// start state going back, so scrubbing the dev preview back undoes the flag.
const addFlagStep = (timeline: gsap.core.Timeline, { flag, value = true, at }: FlagStep) => {
  const store = useMainStore()
  const flagProxy = { value: 0 }
  const writeFlag = () => {
    store[flag] = flagProxy.value === 1 ? value : !value
  }
  timeline.fromTo(
    flagProxy,
    { value: 0 },
    { value: 1, duration: 0, immediateRender: false, onUpdate: writeFlag },
    at
  )
}

// One leg as a paused timeline. Nothing renders until it plays, so building one (the dev
// preview) touches no store value.
export const buildLegTimeline = (
  leg: TransitionLeg,
  { isPlain = false, isPreview = false }: { isPlain?: boolean; isPreview?: boolean } = {}
) => {
  const timeline = gsap.timeline({ id: leg.id, paused: true })
  const steps = isPlain ? toPlainSteps(leg.steps) : leg.steps
  steps.forEach((step) => {
    if (step.flag) addFlagStep(timeline, step)
    else addVeilStep(timeline, step, isPreview)
  })
  return timeline
}

interface RunningLeg {
  leg: TransitionLeg
  timeline: gsap.core.Timeline
  veils: VeilName[]
}

const runningLegs = new Set<RunningLeg>()

// Whatever touches a veil last wins: a new leg or value stops any leg running on it.
const stopLegsOnVeils = (veils: VeilName[]) => {
  runningLegs.forEach((running) => {
    if (running.veils.some((veil) => veils.includes(veil))) running.timeline.kill()
  })
}

const setVeil = (veil: VeilName, value: number) => {
  stopLegsOnVeils([veil])
  useMainStore()[veil] = value
}

// Resolves true once the leg lands, false if something stopped it.
const playLeg = (leg: TransitionLeg, isPlain: boolean) => {
  const veils = leg.steps.flatMap((step) => (step.veil ? [step.veil] : []))
  stopLegsOnVeils(veils)
  const timeline = buildLegTimeline(leg, { isPlain })
  const running = { leg, timeline, veils }
  runningLegs.add(running)
  return new Promise<boolean>((resolve) => {
    const finishLeg = (hasLanded: boolean) => {
      runningLegs.delete(running)
      resolve(hasLanded)
    }
    timeline.eventCallback('onComplete', () => finishLeg(true))
    timeline.eventCallback('onInterrupt', () => finishLeg(false))
    timeline.play()
  })
}

export const isHomePath = (path: string) => path === '/'
export const isGardenPath = (path: string) => path === '/garden' || path.startsWith('/garden/')
// The pages the home page leaves for through the fog: the Garden and the Demos.
export const isPagePath = (path: string) => isGardenPath(path) || isDemosPath(path)

const isLegRunning = (leg: TransitionLeg) => [...runningLegs].some((running) => running.leg === leg)

export const playHomeLeaveForPage = async () => {
  const store = useMainStore()
  // Before the loader has lifted there is no scene to fog.
  const isPlain = prefersReducedMotion() || !store.sceneRevealed
  const hasLanded = await playLeg(TRANSITION_LEGS.homeLeaveForPage, isPlain)
  // Stopped half-way means another navigation took over (undoInterruptedLeave).
  if (hasLanded) setVeil('pageVeil', 1)
}

// Called by the Garden and Demos frames on mount. Nothing to do after a direct visit (no veil).
export const playPageEnter = () => {
  if (useMainStore().pageVeil === 0) return
  playLeg(TRANSITION_LEGS.pageEnter, prefersReducedMotion())
}

export const playPageLeaveForHome = async () => {
  const isPlain = prefersReducedMotion()
  const hasLanded = await playLeg(TRANSITION_LEGS.pageLeaveForHome, isPlain)
  // The rebuilt scene starts behind the dark fog, cleared by playFogClear once the loader
  // lifts.
  if (!hasLanded) return
  const fogStart = isPlain ? 0 : 1
  setVeil('fogCover', fogStart)
  setVeil('fogDarkening', fogStart)
}

// Called by the home page when the loader lifts. A no-op on a first visit (no fog).
export const playFogClear = () => {
  const store = useMainStore()
  if (store.fogCover === 0 && store.fogDarkening === 0) return
  if (prefersReducedMotion()) {
    setVeil('fogCover', 0)
    setVeil('fogDarkening', 0)
  } else {
    playLeg(TRANSITION_LEGS.fogClear, false)
  }
}

const UNDO_HOME_LEAVE: TransitionLeg = {
  id: 'Home → Garden · undone',
  steps: [
    { veil: 'screenVeil', to: 0, ...PLAIN_STEP_TIMING },
    { veil: 'fogCover', to: 0, ...PLAIN_STEP_TIMING },
    { veil: 'fogDarkening', to: 0, ...PLAIN_STEP_TIMING }
  ]
}

// Another navigation took over while a leave was playing (say a Note link clicked as the
// Garden fades out for home): hand the page back the way it was.
export const undoInterruptedLeave = (fromPath: string) => {
  const store = useMainStore()
  // Checked by the running leg too: the menu only leaves 0.3s into it.
  if (
    isHomePath(fromPath) &&
    (isLegRunning(TRANSITION_LEGS.homeLeaveForPage) || store.isLeavingHome)
  ) {
    playLeg(UNDO_HOME_LEAVE, false)
    store.isLeavingHome = false
  } else if (isPagePath(fromPath) && store.pageVeil > 0) {
    playPageEnter()
  }
}
