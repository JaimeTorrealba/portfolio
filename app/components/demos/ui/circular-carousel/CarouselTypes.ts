// Adapted from Vue Bits' CircularCarousel (https://vue-bits.dev/components/circular-carousel),
// MIT + Commons Clause, © David Haz. Split into modules to keep each file small.
import type { ComputedRef, CSSProperties } from 'vue'

export interface CircularCarouselItem {
  src: string
  alt?: string
  title?: string
  subtitle?: string
}

export type CircularCarouselPreset = 'cylinder' | 'orbit' | 'wheel' | 'panorama'
export type CircularCarouselIntro = 'assemble' | 'rise' | 'spin' | 'none'
export type CircularCarouselAutoplay = 'drift' | 'step' | 'off'

export interface CircularCarouselProps {
  items: CircularCarouselItem[]
  preset?: CircularCarouselPreset
  intro?: CircularCarouselIntro
  cardWidth?: number
  aspectRatio?: number
  gap?: number
  curve?: number
  tilt?: number
  perspective?: number
  autoplay?: CircularCarouselAutoplay
  speed?: number
  interval?: number
  direction?: 'left' | 'right'
  draggable?: boolean
  momentum?: number
  snap?: boolean
  pauseOnHover?: boolean
  focusOnClick?: boolean
  parallax?: number
  stretch?: number
  depthFade?: number
  fadeColor?: string
  innerShade?: number
  cornerRadius?: number
  captions?: boolean
  // Prints each item's title over the bottom of its card.
  cardTitles?: boolean
  onChange?: (index: number) => void
  onItemClick?: (item: CircularCarouselItem, index: number) => void
  className?: string
  style?: CSSProperties
}

type OptionalCarouselProp = 'curve' | 'tilt' | 'perspective' | 'onChange' | 'onItemClick' | 'style'

// Props after `withDefaults`: everything with a default is guaranteed to be set.
export type ResolvedCarouselProps = Readonly<
  Required<Omit<CircularCarouselProps, OptionalCarouselProp>> & Pick<CircularCarouselProps, OptionalCarouselProp>
>

export type Vec3 = [number, number, number]

export interface Layout {
  axis: 'x' | 'y'
  tilt: number
  perspective: number
  curve: number
  spread: number
  inward: boolean
  billboard: boolean
  backfaces: boolean
  window: number
}

export interface Tile {
  index: number
  total: number
  start: number
  end: number
  size: number
  move: string
}

export interface Face {
  tile: Tile
  back: boolean
}

interface DragSample {
  time: number
  angle: number
}

export interface PointerPress {
  id: number
  x: number
  y: number
  angle: number
  moved: boolean
  origin: number
  samples: DragSample[]
}

export interface CarouselState {
  angle: number
  velocity: number
  target: number | null
  dir: number
  press: PointerPress | null
  drag: boolean
  hover: boolean
  // Autoplay holds: the Pause button, keyboard focus inside, a finger on the carousel.
  paused: boolean
  focused: boolean
  touching: boolean
  pointer: { inside: boolean; x: number; y: number }
  yaw: number
  pitch: number
  intro: { type: CircularCarouselIntro; start: number } | null
  introDone: boolean
  holdUntil: number
  stepAt: number
  suppressClick: boolean
  wheelTimer: ReturnType<typeof setTimeout> | undefined
  fit: number
  shift: number
  drop: number
  last: number
}

export interface CarouselSettings {
  count: number
  step: number
  radius: number
  layout: Layout
  axis: 'x' | 'y'
  tilt: number
  perspective: number
  cardW: number
  cardH: number
  intro: CircularCarouselIntro
  autoplay: CircularCarouselAutoplay
  speed: number
  interval: number
  draggable: boolean
  momentum: number
  snap: boolean
  pauseOnHover: boolean
  parallax: number
  stretch: number
  depthFade: number
  captions: boolean
  reduced: boolean
}

export interface IntroPose {
  radius: number
  lift: number
}

export interface LeavingItems {
  id: number
  items: CircularCarouselItem[]
  delays: number[]
}

// Mutable bag shared by the motion loop and the input handlers. `wake` and `measureStage`
// are no-ops until the loop starts on mount, and go back to no-ops on teardown.
export interface CarouselRuntime {
  state: CarouselState
  settings: ComputedRef<CarouselSettings>
  cardRefs: (HTMLDivElement | null)[]
  wake: () => void
  measureStage: () => void
}

export interface CarouselElements {
  root: HTMLDivElement
  stage: HTMLDivElement
  camera: HTMLDivElement
  ring: HTMLDivElement
}
