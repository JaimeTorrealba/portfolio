import type { ComputedRef } from 'vue'
import type { CarouselRuntime, CarouselSettings, CarouselState } from './CarouselTypes'

const createCarouselState = (dir: number): CarouselState => ({
  angle: 0,
  velocity: 0,
  target: null,
  dir,
  press: null,
  drag: false,
  hover: false,
  paused: false,
  focused: false,
  touching: false,
  pointer: { inside: false, x: 0, y: 0 },
  yaw: 0,
  pitch: 0,
  intro: null,
  introDone: false,
  holdUntil: 0,
  stepAt: 0,
  suppressClick: false,
  wheelTimer: undefined,
  fit: 1,
  shift: 0,
  drop: 0,
  last: 0
})

export const createCarouselRuntime = (settings: ComputedRef<CarouselSettings>, dir: number): CarouselRuntime => ({
  state: createCarouselState(dir),
  settings,
  cardRefs: [],
  wake: () => {},
  measureStage: () => {}
})
