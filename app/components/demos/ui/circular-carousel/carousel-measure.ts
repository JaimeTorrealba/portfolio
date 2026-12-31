import { CAPTION_SPACE, rotateX, rotateY } from './carousel-math'
import type { CarouselRuntime, CarouselSettings, Vec3 } from './carousel-types'

interface ProjectedBounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

const projectCardCorner = (s: CarouselSettings, angle: number, cx: number, cy: number): Vec3 => {
  let p: Vec3
  if (s.axis === 'x') {
    p = rotateY(rotateX([cx, cy, s.radius], -angle), s.tilt)
  } else if (s.layout.billboard) {
    const c = rotateY([0, 0, s.radius], angle)
    p = rotateX([c[0] + cx, cy, c[2]], s.tilt)
  } else {
    p = rotateX(rotateY([cx, cy, s.radius], angle), s.tilt)
  }
  return [p[0], p[1], p[2] - s.radius]
}

// Sweeps every card corner around the ring and returns the on-screen box they cover.
const measureRingBounds = (s: CarouselSettings): ProjectedBounds => {
  const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }
  const P = s.perspective
  const corners: [number, number][] = [
    [-s.cardW / 2, -s.cardH / 2],
    [s.cardW / 2, -s.cardH / 2],
    [-s.cardW / 2, s.cardH / 2],
    [s.cardW / 2, s.cardH / 2]
  ]
  const limit = s.layout.window ? s.layout.window * s.step : 180
  for (let a = -limit; a <= limit; a += limit / 24) {
    for (const [cx, cy] of corners) {
      const p = projectCardCorner(s, a, cx, cy)
      if (p[2] >= P * 0.95) continue
      const k = P / (P - p[2])
      bounds.minX = Math.min(bounds.minX, p[0] * k)
      bounds.maxX = Math.max(bounds.maxX, p[0] * k)
      bounds.minY = Math.min(bounds.minY, p[1] * k)
      bounds.maxY = Math.max(bounds.maxY, p[1] * k)
    }
  }
  return bounds
}

// Scales and offsets the stage so the whole ring fits inside the root element.
export const createStageFitMeasure = (runtime: CarouselRuntime, root: HTMLDivElement, stage: HTMLDivElement) => () => {
  const { state } = runtime
  const s = runtime.settings.value
  const rect = root.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const room = s.captions ? CAPTION_SPACE : 0
  const width = rect.width * 0.94
  const height = (rect.height - room) * 0.92
  const { minX, maxX, minY, maxY } = s.layout.inward
    ? { minX: -width / 2, maxX: width / 2, minY: -s.cardH / 2, maxY: s.cardH / 2 }
    : measureRingBounds(s)
  const spanX = Math.max(maxX - minX, 1)
  const spanY = Math.max(maxY - minY, 1)
  const fit = Math.min(1, width / spanX, height / spanY)
  state.fit = fit
  state.shift = -((minY + maxY) / 2) * fit - room / 2
  state.drop = s.axis === 'x' ? (rect.width / fit) * 0.55 + s.cardW : (rect.height / fit) * 0.55 + s.cardH
  stage.style.perspective = `${s.perspective}px`
  stage.style.transform = `translate3d(0, ${state.shift}px, 0) scale(${fit})`
}
