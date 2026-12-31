// The legs of the home ↔ framed-page transition (utils/framedPageTransition.ts): which
// store veils each one tweens, when and how. The dev preview (plugins/gsap-devtools.client.ts)
// builds its timelines from these same steps.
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
// The store values a leg tweens (each 0..1) and the flags it sets (stores/index.ts).
export type VeilName = 'fogCover' | 'fogDarkening' | 'screenVeil' | 'pageVeil'
export type FlagName = 'isLeavingHome'

export interface VeilStep {
  veil: VeilName
  flag?: undefined
  from?: number
  to: number
  at: number
  duration: number
  ease?: string
  isMotion?: boolean
}

export interface FlagStep {
  flag: FlagName
  veil?: undefined
  value?: boolean
  at: number
  isMotion?: undefined
}

export type TransitionStep = VeilStep | FlagStep

export interface TransitionLeg {
  id: string
  steps: TransitionStep[]
}

type TransitionLegName = 'homeLeaveForPage' | 'pageEnter' | 'pageLeaveForHome' | 'fogClear'

export const TRANSITION_LEGS: Record<TransitionLegName, TransitionLeg> = {
  homeLeaveForPage: {
    id: 'Home → Garden · home leaves',
    steps: [
      // Linear on purpose: most billows sit mid-range, so screen coverage runs ahead of
      // fogCover (the whole view is fog from about 0.8). Over 1.1s that shows the first wisps
      // within 0.1s, hides about 60% of the view at 0.5s and all of it at about 0.9s.
      { veil: 'fogCover', from: 0, to: 1, at: 0, duration: 1.1, ease: 'none', isMotion: true },
      // The menu buttons play their own exit (menuTransitions.ts) once the fog hides most of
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
