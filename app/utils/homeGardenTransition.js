import { gsap } from 'gsap'
import { useMainStore } from '@/stores'
import { prefersReducedMotion } from '@/utils/motion.js'
import { isDemosPath } from '#shared/demos'

// The home ↔ Garden transition, run by the router guard in
// plugins/home-garden-transition.client.js. The Demos pages (/demos and each demo) play
// the same legs as the Garden: below, "the Garden" stands for any of these framed pages,
// and pageVeil fades whichever frame is mounted (layouts/garden.vue, layouts/demos.vue).
// The scene is always destroyed on the Garden,
// so each direction is a leave, then the route change, then an enter on the other side.
// Every leg is a GSAP timeline of tweens on the store's 0..1 veils (stores/index.js);
// the components render them. The dev preview in plugins/gsap-devtools.client.js builds
// the same timelines, so GSDevTools scrubs the real timings.
//
// Home → Garden (1.2s): a fog billboard in front of the camera billows in from the first
// frames, hiding most of the view by 0.6s, when the menu leaves, and all of it by about
// 0.9s; from 0.3s the fog also turns gradually to #111, most of it at the end; the screen veil makes the hand-off to the Garden's exact #111; the route
// changes under it and the Garden fades up.
// Garden → home: the Garden fades into the #111 background, the loader plays as always,
// and when it lifts the rebuilt scene starts behind the dark fog, which lightens and thins
// away.

// `at` is where a step starts in its leg, in seconds. A veil step tweens a store value;
// `from` is where the dev preview starts it (a real run starts from the current value). A
// flag step sets a store boolean to `value` (true unless given) at `at`, and back when
// scrubbed back past it.
export const TRANSITION_LEGS = {
  homeLeaveForPage: {
    id: 'Home → Garden · home leaves',
    steps: [
      // Linear on purpose: most billows sit mid-range, so screen coverage runs ahead of
      // fogCover (the whole view is fog from about 0.8). Over 1.1s that shows the first wisps
      // within 0.1s, hides about 60% of the view at 0.5s and all of it at about 0.9s.
      { veil: 'fogCover', from: 0, to: 1, at: 0, duration: 1.1, ease: 'none', isMotion: true },
      // The menu buttons play their own exit (menuTransitions.js) once the fog hides most of
      // the view (about 80% at 0.6s).
      { flag: 'isLeavingHome', at: 0.6 },
      // Starts while the fog is still rolling in (0.3s) but eases in hard (GSAP power2 is
      // cubic): the fog colours are already dark, so a fast or even change reads as black
      // early. About 20% toward #111 at 0.77s, 40% at 0.9s, all of it at 1.1s.
      {
        veil: 'fogDarkening',
        from: 0,
        to: 1,
        at: 0.3,
        duration: 0.8,
        ease: 'power2.in',
        isMotion: true
      },
      // The hand-off to the page's exact #111.
      { veil: 'screenVeil', from: 0, to: 1, at: 1.05, duration: 0.15, ease: 'none' }
    ]
  },
  pageEnter: {
    id: 'Home → Garden · Garden enters',
    steps: [{ veil: 'pageVeil', from: 1, to: 0, at: 0, duration: 0.4, ease: 'power2.out' }]
  },
  pageLeaveForHome: {
    id: 'Garden → home · Garden leaves',
    steps: [{ veil: 'pageVeil', from: 0, to: 1, at: 0, duration: 0.35, ease: 'power2.in' }]
  },
  fogClear: {
    id: 'Garden → home · fog clears',
    steps: [
      {
        veil: 'fogDarkening',
        from: 1,
        to: 0,
        at: 0,
        duration: 0.8,
        ease: 'power2.out',
        isMotion: true
      },
      {
        veil: 'fogCover',
        from: 1,
        to: 0,
        at: 0.3,
        duration: 1.3,
        ease: 'power2.out',
        isMotion: true
      }
    ]
  }
}

// Reduced motion (or no scene yet): no fog and no movement, every step a short
// cross-fade through #111.
const PLAIN_STEP_TIMING = { at: 0, duration: 0.2, ease: 'none' }

const toPlainSteps = (steps) =>
  steps
    .filter((step) => !step.isMotion)
    .map((step) => (step.flag ? { ...step, at: 0 } : { ...step, ...PLAIN_STEP_TIMING }))

// Each step tweens a stand-in number and writes it to the store, so GSAP never tags the
// store itself with its bookkeeping.
const addVeilStep = (timeline, { veil, from, to, at, duration, ease }, isPreview) => {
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
const addFlagStep = (timeline, { flag, value = true, at }) => {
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
export const buildLegTimeline = (leg, { isPlain = false, isPreview = false } = {}) => {
  const timeline = gsap.timeline({ id: leg.id, paused: true })
  const steps = isPlain ? toPlainSteps(leg.steps) : leg.steps
  steps.forEach((step) => {
    if (step.flag) addFlagStep(timeline, step)
    else addVeilStep(timeline, step, isPreview)
  })
  return timeline
}

const runningLegs = new Set()

// Whatever touches a veil last wins: a new leg or value stops any leg running on it.
const stopLegsOnVeils = (veils) => {
  runningLegs.forEach((running) => {
    if (running.veils.some((veil) => veils.includes(veil))) running.timeline.kill()
  })
}

const setVeil = (veil, value) => {
  stopLegsOnVeils([veil])
  useMainStore()[veil] = value
}

// Resolves true once the leg lands, false if something stopped it.
const playLeg = (leg, isPlain) => {
  const veils = leg.steps.map((step) => step.veil).filter(Boolean)
  stopLegsOnVeils(veils)
  const timeline = buildLegTimeline(leg, { isPlain })
  const running = { leg, timeline, veils }
  runningLegs.add(running)
  return new Promise((resolve) => {
    const finishLeg = (hasLanded) => {
      runningLegs.delete(running)
      resolve(hasLanded)
    }
    timeline.eventCallback('onComplete', () => finishLeg(true))
    timeline.eventCallback('onInterrupt', () => finishLeg(false))
    timeline.play()
  })
}

export const isHomePath = (path) => path === '/'
export const isGardenPath = (path) => path === '/garden' || path.startsWith('/garden/')
// The pages the home page leaves for through the fog: the Garden and the Demos.
export const isPagePath = (path) => isGardenPath(path) || isDemosPath(path)

const isLegRunning = (leg) => [...runningLegs].some((running) => running.leg === leg)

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

const UNDO_HOME_LEAVE = {
  id: 'Home → Garden · undone',
  steps: [
    { veil: 'screenVeil', to: 0, ...PLAIN_STEP_TIMING },
    { veil: 'fogCover', to: 0, ...PLAIN_STEP_TIMING },
    { veil: 'fogDarkening', to: 0, ...PLAIN_STEP_TIMING }
  ]
}

// Another navigation took over while a leave was playing (say a Note link clicked as the
// Garden fades out for home): hand the page back the way it was.
export const undoInterruptedLeave = (fromPath) => {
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
