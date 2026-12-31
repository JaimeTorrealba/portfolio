import type { ComputedRef } from 'vue'
import { createScanRenderer } from './GridScanRenderer'
import { clamp, createScanScene, INTRO_SECONDS } from './GridScanScene'
import type { GridScanSettings } from './GridScanTypes'

interface GridScanLoopOptions {
  container: HTMLDivElement
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  settings: ComputedRef<GridScanSettings>
}

const locatePointer = (container: HTMLDivElement, event: PointerEvent) => {
  const rect = container.getBoundingClientRect()
  const u = (event.clientX - rect.left) / Math.max(1, rect.width)
  const v = 1 - (event.clientY - rect.top) / Math.max(1, rect.height)
  return { u, v, inside: u >= 0 && u <= 1 && v >= 0 && v <= 1 }
}

// Runs frames only while something animates and the canvas is on screen. Pointer events are
// read from `window`, so the background still reacts with content layered on top of it.
// Returns `wake` (restart frames) and `teardown`, or null if WebGL setup failed.
export const startGridScanLoop = ({ container, canvas, gl, settings }: GridScanLoopOptions) => {
  const scanScene = createScanScene(settings)
  const renderer = createScanRenderer({ gl, canvas, container, settings, scanScene })
  if (!renderer) return null
  const { scene } = scanScene
  const { pointer, look, scan, hover, pings } = scene
  let raf = 0
  let last = 0
  let visible = true
  let leaveTimer = 0

  const isBusy = (s: GridScanSettings) =>
    scene.introClock < 1 ||
    (!s.reducedMotion && s.autoScan) ||
    !scan.waiting ||
    pings.length > 0 ||
    scanScene.isEyeSettling() ||
    hover.strength > 0.002 ||
    (!s.reducedMotion && s.parallax > 0 && !look.held) ||
    (s.points && !s.reducedMotion && scan.alpha > 0)

  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) return
    const s = settings.value
    const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60
    last = now
    scene.time += dt
    if (scene.introClock < 1) scene.introClock = Math.min(1, scene.introClock + dt / INTRO_SECONDS)
    scanScene.updateScan(s, scanScene.measureRoom().roomDepth)
    scanScene.aimEye(s)
    scanScene.updateEye(dt)
    scanScene.updateHover(s, dt)
    scanScene.updatePings(dt)
    renderer.draw()
    if (isBusy(s)) raf = requestAnimationFrame(frame)
    else last = 0
  }

  const wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }

  const releaseLook = () => {
    look.held = false
    wake()
  }

  const onPointerMove = (event: PointerEvent) => {
    const s = settings.value
    const { u, v, inside } = locatePointer(container, event)
    const wasInside = pointer.inside
    Object.assign(pointer, { x: u, y: v, inside })
    if (inside) {
      window.clearTimeout(leaveTimer)
      leaveTimer = 0
      if (s.interactive && !s.reducedMotion) Object.assign(look, { x: clamp(u * 2 - 1, -1, 1), y: clamp(v * 2 - 1, -1, 1), held: true })
    } else if (wasInside && !leaveTimer) {
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0
        releaseLook()
      }, 220)
    }
    wake()
  }

  const onPointerDown = (event: PointerEvent) => {
    const s = settings.value
    const { u, v, inside } = locatePointer(container, event)
    if (!inside || s.reducedMotion || s.clickEffect === 'none') return
    if (s.clickEffect === 'scan') {
      if (scene.introClock >= 1) scanScene.startSweep(s)
    } else {
      scanScene.addPing(u, v)
    }
    wake()
  }

  const onPointerLeave = () => {
    pointer.inside = false
    releaseLook()
  }

  const onVisibility = () => {
    last = 0
    wake()
  }

  const resizeObserver = new ResizeObserver(() => {
    renderer.resize()
    renderer.draw()
    wake()
  })
  resizeObserver.observe(container)
  const intersection = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    if (visible) onVisibility()
  })
  intersection.observe(container)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave)
  document.addEventListener('visibilitychange', onVisibility)

  renderer.resize()
  renderer.draw()
  wake()

  const teardown = () => {
    cancelAnimationFrame(raf)
    window.clearTimeout(leaveTimer)
    resizeObserver.disconnect()
    intersection.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    document.documentElement.removeEventListener('pointerleave', onPointerLeave)
    document.removeEventListener('visibilitychange', onVisibility)
    renderer.dispose()
  }

  return { wake, teardown }
}
