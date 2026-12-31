import { ref, type Ref } from 'vue'
import { clamp, DRAG_THRESHOLD, nearestStepAngle } from './CarouselMath'
import type { CarouselRuntime, CircularCarouselItem, PointerPress, ResolvedCarouselProps } from './CarouselTypes'

interface CarouselInputOptions {
  props: ResolvedCarouselProps
  runtime: CarouselRuntime
  rootRef: Ref<HTMLDivElement | null>
  shownItems: Ref<CircularCarouselItem[]>
  getActiveIndex: () => number
}

const HOLD_AFTER_FOCUS = 2800

const degreesPerPixel = (runtime: CarouselRuntime) =>
  180 / (Math.PI * runtime.settings.value.radius * runtime.state.fit)

const releaseVelocity = (press: PointerPress) => {
  const first = press.samples[0]
  const last = press.samples[press.samples.length - 1]
  if (!first || !last) return 0
  const span = (last.time - first.time) / 1000
  return span > 0.008 ? clamp((last.angle - first.angle) / span, -1400, 1400) : 0
}

export const useCarouselInput = ({ props, runtime, rootRef, shownItems, getActiveIndex }: CarouselInputOptions) => {
  const { state } = runtime
  const dragging = ref(false)

  const focusIndex = (index: number) => {
    let target = -index * runtime.settings.value.step
    target += 360 * Math.round((state.angle - target) / 360)
    state.target = target
    state.holdUntil = performance.now() + HOLD_AFTER_FOCUS
    runtime.wake()
  }

  const stepBy = (delta: number) => {
    const s = runtime.settings.value
    const base = state.target ?? nearestStepAngle(state.angle, s.step)
    state.target = base - delta * s.step * (s.layout.inward ? -1 : 1)
    state.holdUntil = performance.now() + HOLD_AFTER_FOCUS
    runtime.wake()
  }

  const updatePointer = (event: PointerEvent) => {
    const root = rootRef.value
    if (!root) return
    const rect = root.getBoundingClientRect()
    state.pointer.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
    state.pointer.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
  }

  const handlePointerDown = (event: PointerEvent) => {
    state.suppressClick = false
    // A finger on the carousel holds the drift until it lifts (releasePointer).
    if (event.pointerType === 'touch') {
      state.touching = true
      runtime.wake()
    }
    if (!props.draggable || event.button !== 0) return
    state.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      angle: state.angle,
      moved: false,
      origin: 0,
      samples: [{ time: performance.now(), angle: state.angle }]
    }
  }

  // Returns false when the gesture turned out to be a cross-axis scroll and was dropped.
  const beginDrag = (event: PointerEvent, press: PointerPress, delta: number, cross: number) => {
    if (Math.abs(cross) > Math.abs(delta) * 1.2 && event.pointerType !== 'mouse') {
      state.press = null
      return false
    }
    press.moved = true
    press.origin = delta
    state.drag = true
    state.target = null
    state.velocity = 0
    dragging.value = true
    try {
      rootRef.value?.setPointerCapture(event.pointerId)
    } catch {
      state.drag = true
    }
    return true
  }

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      state.pointer.inside = true
      updatePointer(event)
    }
    const press = state.press
    if (!press || press.id !== event.pointerId) {
      runtime.wake()
      return
    }
    const s = runtime.settings.value
    const delta = s.axis === 'x' ? event.clientY - press.y : event.clientX - press.x
    const cross = s.axis === 'x' ? event.clientX - press.x : event.clientY - press.y
    if (!press.moved) {
      if (Math.abs(delta) < DRAG_THRESHOLD) return
      if (!beginDrag(event, press, delta, cross)) return
    }
    state.angle = press.angle + (delta - press.origin) * degreesPerPixel(runtime) * (s.layout.inward ? -1 : 1)
    const now = performance.now()
    press.samples.push({ time: now, angle: state.angle })
    while (press.samples.length > 2 && now - press.samples[0]!.time > 110) press.samples.shift()
    runtime.wake()
  }

  // Lifting a finger, or ending a drag, holds the drift a moment longer, so the visitor can
  // read the card they stopped on.
  const releaseTouch = (event: PointerEvent) => {
    if (event.pointerType !== 'touch' || !state.touching) return
    state.touching = false
    state.holdUntil = performance.now() + HOLD_AFTER_FOCUS
    runtime.wake()
  }

  const releasePointer = (event: PointerEvent) => {
    releaseTouch(event)
    const press = state.press
    if (!press || press.id !== event.pointerId) return
    state.press = null
    if (!press.moved) return
    state.drag = false
    dragging.value = false
    state.suppressClick = true
    state.holdUntil = performance.now() + HOLD_AFTER_FOCUS
    const s = runtime.settings.value
    const velocity = releaseVelocity(press)
    state.velocity = velocity
    if (Math.abs(velocity) > 60) state.dir = Math.sign(velocity)
    const coasting = s.autoplay === 'drift' && !(s.pauseOnHover && state.hover && event.pointerType === 'mouse')
    if (s.snap && !coasting) {
      const tau = 0.18 + s.momentum * 1.5
      state.target = nearestStepAngle(state.angle + velocity * tau * 0.55, s.step)
    }
    runtime.wake()
  }

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    state.hover = true
    runtime.wake()
  }

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') {
      state.hover = false
      state.pointer.inside = false
    }
    runtime.wake()
  }

  const handleClick = (event: MouseEvent) => {
    if (state.suppressClick) {
      state.suppressClick = false
      return
    }
    const card = (event.target as HTMLElement | null)?.closest?.('[data-cc-index]')
    if (!card) return
    const index = Number(card.getAttribute('data-cc-index'))
    if (props.focusOnClick) focusIndex(index)
    const clickedItem = shownItems.value[index]
    if (clickedItem) props.onItemClick?.(clickedItem, index)
  }

  const openItemAt = (index: number) => {
    const item = shownItems.value[index]
    if (item) props.onItemClick?.(item, index)
  }

  // Only keys pressed on the carousel itself: Enter or Space on its Pause button must not
  // also open the front demo. A key press means a keyboard user is here, so the drift holds
  // until the focus leaves (UseCarouselFocusHold.ts).
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget) return
    state.focused = true
    const axis = runtime.settings.value.axis
    const forward = axis === 'x' ? 'ArrowDown' : 'ArrowRight'
    const backward = axis === 'x' ? 'ArrowUp' : 'ArrowLeft'
    const activeIndex = getActiveIndex()
    if (event.key === forward) stepBy(1)
    else if (event.key === backward) stepBy(-1)
    else if (event.key === 'Home') focusIndex(0)
    else if (event.key === 'End') focusIndex(shownItems.value.length - 1)
    else if (event.key === 'Enter' || event.key === ' ') openItemAt(activeIndex)
    else return
    event.preventDefault()
  }

  const handleWheel = (event: WheelEvent) => {
    const s = runtime.settings.value
    if (!s.draggable) return
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : 0
    if (!delta) return
    event.preventDefault()
    const perPixel = degreesPerPixel(runtime) * (s.layout.inward ? -1 : 1)
    state.target = null
    state.angle -= delta * perPixel
    state.velocity = -delta * perPixel * 30
    state.holdUntil = performance.now() + 1600
    clearTimeout(state.wheelTimer)
    state.wheelTimer = setTimeout(() => {
      const { snap, step } = runtime.settings.value
      if (snap) state.target = nearestStepAngle(state.angle + state.velocity * 0.12, step)
      runtime.wake()
    }, 140)
    runtime.wake()
  }

  return {
    dragging,
    handlePointerDown,
    handlePointerMove,
    releasePointer,
    handlePointerEnter,
    handlePointerLeave,
    handleClick,
    handleKeyDown,
    handleWheel
  }
}
