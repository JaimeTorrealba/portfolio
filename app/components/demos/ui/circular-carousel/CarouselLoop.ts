import type { Ref } from 'vue'
import { createStageFitMeasure } from './CarouselMeasure'
import { advanceCarouselMotion } from './CarouselMotion'
import { renderCarouselFrame } from './CarouselRender'
import type { CarouselElements, CarouselRuntime } from './CarouselTypes'

interface CarouselLoopOptions {
  runtime: CarouselRuntime
  elements: CarouselElements
  ready: Ref<boolean>
  syncActiveIndex: (index: number) => void
  onWheel: (event: WheelEvent) => void
}

// Runs the rAF loop only while something moves and the carousel is on screen; `runtime.wake`
// restarts it. Returns the teardown for unmount.
export const startCarouselLoop = ({ runtime, elements, ready, syncActiveIndex, onWheel }: CarouselLoopOptions) => {
  const { state } = runtime
  const { root, stage } = elements
  let raf = 0
  let visible = true

  const stopFrames = () => {
    cancelAnimationFrame(raf)
    raf = 0
    state.last = 0
  }

  const frame = (now: number) => {
    raf = 0
    const s = runtime.settings.value
    const dt = state.last ? Math.min((now - state.last) / 1000, 0.05) : 1 / 60
    state.last = now
    const busy = advanceCarouselMotion(state, s, ready.value, dt, now)
    renderCarouselFrame(runtime, elements, s, now, syncActiveIndex)
    if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame)
    else state.last = 0
  }

  runtime.measureStage = createStageFitMeasure(runtime, root, stage)
  runtime.wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }

  const onVisibility = () => {
    if (document.hidden) stopFrames()
    else runtime.wake()
  }

  const resize = new ResizeObserver(() => {
    runtime.measureStage()
    runtime.wake()
  })
  resize.observe(root)

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    if (visible) runtime.wake()
    else stopFrames()
  })
  io.observe(root)

  root.addEventListener('wheel', onWheel, { passive: false })
  document.addEventListener('visibilitychange', onVisibility)

  runtime.measureStage()
  renderCarouselFrame(runtime, elements, runtime.settings.value, performance.now(), syncActiveIndex)
  runtime.wake()

  return () => {
    stopFrames()
    resize.disconnect()
    io.disconnect()
    clearTimeout(state.wheelTimer)
    root.removeEventListener('wheel', onWheel)
    document.removeEventListener('visibilitychange', onVisibility)
    runtime.wake = () => {}
    runtime.measureStage = () => {}
  }
}
