import type { CarouselRuntime } from './CarouselTypes'

// Keyboard focus anywhere inside the carousel holds the autoplay (WCAG 2.2.2), besides
// hovering, dragging and the touch hold in UseCarouselInput.ts. A mouse click that focuses
// the carousel doesn't count, so it drifts on once the pointer leaves. Stopping it for good
// is the settings menu's Pause option (MotionSettingsOption.vue): reduced motion turns the
// autoplay off (UseCarouselLayout.ts).
export const useCarouselFocusHold = (runtime: CarouselRuntime) => {
  const { state } = runtime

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

  return { holdOnKeyboardFocus, releaseOnFocusLeave }
}
