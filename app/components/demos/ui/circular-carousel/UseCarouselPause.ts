import { ref } from 'vue'
import type { CarouselRuntime } from './CarouselTypes'

// The ways a visitor stops the autoplay (WCAG 2.2.2), besides hovering, dragging and the
// touch hold in UseCarouselInput.ts: the Pause button, which holds it until pressed again,
// and keyboard focus anywhere inside the carousel. A mouse click that focuses the carousel
// doesn't count, so it drifts on once the pointer leaves.
export const useCarouselPause = (runtime: CarouselRuntime) => {
  const { state } = runtime
  const isPaused = ref(false)

  const togglePaused = () => {
    isPaused.value = !isPaused.value
    state.paused = isPaused.value
    runtime.wake()
  }

  const holdOnKeyboardFocus = (event: FocusEvent) => {
    state.focused = (event.target as Element).matches(':focus-visible')
    runtime.wake()
  }

  const releaseOnFocusLeave = (event: FocusEvent) => {
    const root = event.currentTarget as Element
    if (root.contains(event.relatedTarget as Node | null)) return
    state.focused = false
    runtime.wake()
  }

  return { isPaused, togglePaused, holdOnKeyboardFocus, releaseOnFocusLeave }
}
