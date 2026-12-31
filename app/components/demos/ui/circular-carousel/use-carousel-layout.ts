import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { clamp, INTRO_LENGTH, OVERLAP, PRESETS, TILES } from './carousel-math'
import type {
  CarouselSettings,
  CircularCarouselItem,
  CircularCarouselPreset,
  Face,
  ResolvedCarouselProps,
  Tile
} from './carousel-types'

export const usePrefersReducedMotion = () => {
  const reduced = ref(false)
  let reducedQuery: MediaQueryList | undefined
  const updateReduced = () => {
    reduced.value = Boolean(reducedQuery?.matches)
  }
  onMounted(() => {
    reducedQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!reducedQuery) return
    updateReduced()
    reducedQuery.addEventListener?.('change', updateReduced)
  })
  onBeforeUnmount(() => reducedQuery?.removeEventListener?.('change', updateReduced))
  return reduced
}

const buildCardTiles = (curved: number, size: number, radius: number, inward: boolean, axis: 'x' | 'y'): Tile[] => {
  const total = curved > 0.001 ? TILES : 1
  const length = size / total
  const bend = curved > 0.001 ? radius / curved : 0
  return Array.from({ length: total }, (_, index) => {
    const start = index * length - (index > 0 ? OVERLAP / 2 : 0)
    const end = (index + 1) * length + (index < total - 1 ? OVERLAP / 2 : 0)
    const center = (start + end) / 2 - size / 2
    const alpha = bend ? center / bend : 0
    const shift = bend ? bend * Math.sin(alpha) : center
    const sink = bend ? bend * (1 - Math.cos(alpha)) : 0
    const depth = inward ? sink : -sink
    const turn = ((inward ? -alpha : alpha) * 180) / Math.PI
    const move =
      axis === 'x'
        ? `translate3d(0px, ${shift}px, ${depth}px) rotateX(${-turn}deg)`
        : `translate3d(${shift}px, 0px, ${depth}px) rotateY(${turn}deg)`
    return { index, total, start, end, size: end - start, move }
  })
}

export const useCarouselLayout = (
  props: ResolvedCarouselProps,
  shownItems: Ref<CircularCarouselItem[]>,
  reduced: Ref<boolean>
) => {
  const count = computed(() => shownItems.value.length)
  const shape = computed<CircularCarouselPreset>(() => (PRESETS[props.preset] ? props.preset : 'cylinder'))
  const layout = computed(() => PRESETS[shape.value])
  const axis = computed(() => layout.value.axis)
  const tiltValue = computed(() => props.tilt ?? layout.value.tilt)
  const curveValue = computed(() => (layout.value.billboard ? 0 : clamp(props.curve ?? layout.value.curve, 0, 1)))

  const cardW = computed(() => Math.max(40, props.cardWidth))
  const cardH = computed(() => cardW.value / clamp(props.aspectRatio, 0.2, 5))
  const along = computed(() => (axis.value === 'x' ? cardH.value : cardW.value))
  const step = computed(() => 360 / count.value)

  const radius = computed(() => {
    const n = Math.max(count.value, 3)
    const pitch = (along.value + props.gap) * layout.value.spread
    const chord = pitch / (2 * Math.sin(Math.PI / n))
    const arc = (n * pitch) / (2 * Math.PI)
    return Math.max(chord + (arc - chord) * curveValue.value, along.value * 0.6)
  })

  const tiles = computed(() =>
    buildCardTiles(curveValue.value, along.value, radius.value, layout.value.inward, axis.value)
  )

  const faces = computed<Face[]>(() => {
    const front = tiles.value.map((tile) => ({ tile, back: false }))
    if (!layout.value.backfaces) return front
    return [...front, ...tiles.value.map((tile) => ({ tile, back: true }))]
  })

  const settings = computed<CarouselSettings>(() => ({
    count: count.value,
    step: step.value,
    radius: radius.value,
    layout: layout.value,
    axis: axis.value,
    tilt: tiltValue.value,
    perspective: layout.value.inward ? radius.value : (props.perspective ?? layout.value.perspective),
    cardW: cardW.value,
    cardH: cardH.value,
    intro: reduced.value ? 'none' : props.intro in INTRO_LENGTH ? props.intro : 'rise',
    autoplay: reduced.value ? 'off' : props.autoplay,
    speed: props.speed,
    interval: Math.max(0.5, props.interval),
    draggable: props.draggable,
    momentum: clamp(props.momentum, 0, 1),
    snap: props.snap,
    pauseOnHover: props.pauseOnHover,
    parallax: reduced.value ? 0 : clamp(props.parallax, 0, 1),
    stretch: reduced.value ? 0 : clamp(props.stretch, 0, 1),
    depthFade: clamp(props.depthFade, 0, 1),
    captions: props.captions,
    reduced: reduced.value
  }))

  return { count, shape, layout, axis, tiltValue, cardW, cardH, along, radius, faces, settings }
}
