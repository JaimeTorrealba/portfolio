import type { ComputedRef } from 'vue'
import type { GridScanSettings, ScanPing } from './GridScanTypes'

export const MAX_PINGS = 4
const PING_LIFE = 2.4
export const INTRO_SECONDS = 2.2
const EYE_DISTANCE = 1.25

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// Animation state of the room: the viewer's eye, the scan sweep, hover light and click pings.
// Mutated in place every frame, then read by the renderer.
export const createScanScene = (settings: ComputedRef<GridScanSettings>) => {
  const scene = {
    view: { width: 1, height: 1, ratio: 1 },
    eye: { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, f: EYE_DISTANCE, vf: 0, tf: EYE_DISTANCE },
    pointer: { x: 0, y: 0, inside: false },
    look: { x: 0, y: 0, held: false },
    hover: { x: 0, y: 0, z: 0, strength: 0, ready: false },
    scan: { z: 0, dir: 1, alpha: 0, start: 0, sweeps: 0, waiting: false },
    pings: [] as ScanPing[],
    pingData: new Float32Array(MAX_PINGS * 4),
    pingAlpha: new Float32Array(MAX_PINGS),
    time: 0,
    introClock: settings.value.intro && !settings.value.reducedMotion ? 0 : 1
  }
  const { view, eye, pointer, look, hover, scan, pings } = scene

  const measureRoom = () => {
    const s = settings.value
    const aspect = view.width / view.height
    const cy = 1 / Math.round(s.cells)
    const cx = aspect / Math.max(1, Math.round(aspect / cy))
    const roomDepth = Math.max(cy, Math.round(s.depth / cy) * cy)
    return { aspect, cx, cy, roomDepth }
  }

  // Where a ray from the eye through screen point (u, v) hits the room's walls.
  const castRay = (u: number, v: number) => {
    const { aspect, roomDepth } = measureRoom()
    const px = (u - 0.5) * aspect
    const py = v - 0.5
    const dx = px - eye.x
    const dy = py - eye.y
    const dz = eye.f
    const sx = dx > 0 ? 0.5 * aspect : -0.5 * aspect
    const sy = dy > 0 ? 0.5 : -0.5
    let t = roomDepth / dz
    if (Math.abs(dx) > 1e-6) t = Math.min(t, (sx - px) / dx)
    if (Math.abs(dy) > 1e-6) t = Math.min(t, (sy - py) / dy)
    return { x: px + dx * t, y: py + dy * t, z: dz * t }
  }

  const startSweep = (s: GridScanSettings) => {
    scan.dir = s.direction === 'backward' || (s.direction === 'pingpong' && scan.sweeps % 2 === 1) ? -1 : 1
    scan.start = scene.time
    scan.waiting = false
    scan.sweeps += 1
  }

  const waitForNextSweep = () => {
    scan.waiting = true
    scan.start = scene.time
    scan.alpha = 0
  }

  const updateScan = (s: GridScanSettings, roomDepth: number) => {
    // Paused mid-intro or mid-sweep: cut it, as reduced motion would have from the start.
    if (s.reducedMotion) {
      scene.introClock = 1
      if (!scan.waiting) return waitForNextSweep()
    }
    if (scene.introClock < 1) {
      const k = scene.introClock
      scan.dir = 1
      scan.z = k * (roomDepth + 0.4) - 0.2
      scan.alpha = Math.min(1, k * 6) * (1 - Math.max(0, k - 0.85) / 0.15)
      return
    }
    if (scan.sweeps === 0 && !scan.waiting) waitForNextSweep()
    if (scan.waiting) {
      scan.alpha = 0
      if (s.autoScan && !s.reducedMotion && scene.time - scan.start >= s.delay) startSweep(s)
      return
    }
    const k = (scene.time - scan.start) / s.duration
    if (k >= 1) return waitForNextSweep()
    const travel = k * (roomDepth + 0.3) - 0.15
    scan.z = scan.dir > 0 ? travel : roomDepth - travel
    scan.alpha = Math.min(1, k / 0.12) * Math.min(1, (1 - k) / 0.12)
  }

  // Sets where the eye wants to be: the pointer while held, a slow idle drift otherwise.
  const aimEye = (s: GridScanSettings) => {
    const aspect = view.width / view.height
    const drift = s.reducedMotion ? 0 : 1
    const t = scene.time
    const nx = look.held ? look.x : (Math.sin(t * 0.21) * 0.2 + Math.sin(t * 0.083 + 1.3) * 0.12) * drift
    const ny = look.held ? look.y : Math.sin(t * 0.17 + 2.1) * 0.16 * drift
    eye.tx = nx * s.parallax * 0.22 * aspect
    eye.ty = ny * s.parallax * 0.22
  }

  // Springs the eye towards its target in fixed sub-steps.
  const updateEye = (dt: number) => {
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)))
    const h = dt / steps
    for (let i = 0; i < steps; i++) {
      eye.vx += ((eye.tx - eye.x) * 42 - eye.vx * 11) * h
      eye.vy += ((eye.ty - eye.y) * 42 - eye.vy * 11) * h
      eye.vf += ((eye.tf - eye.f) * 42 - eye.vf * 11) * h
      eye.x += eye.vx * h
      eye.y += eye.vy * h
      eye.f += eye.vf * h
    }
  }

  const updateHover = (s: GridScanSettings, dt: number) => {
    const aim = s.interactive && pointer.inside && !s.reducedMotion ? 1 : 0
    if (aim) {
      const target = castRay(pointer.x, pointer.y)
      if (!hover.ready) Object.assign(hover, target, { ready: true })
      const follow = 1 - Math.exp(-dt / 0.08)
      hover.x += (target.x - hover.x) * follow
      hover.y += (target.y - hover.y) * follow
      hover.z += (target.z - hover.z) * follow
    }
    hover.strength += (aim - hover.strength) * (1 - Math.exp(-dt / 0.25))
    if (!aim && hover.strength < 0.01) hover.ready = false
  }

  const updatePings = (dt: number) => {
    for (let i = pings.length - 1; i >= 0; i--) {
      pings[i].age += dt
      if (pings[i].age > PING_LIFE) pings.splice(i, 1)
    }
    for (let i = 0; i < MAX_PINGS; i++) {
      const ping = pings[i]
      if (!ping) {
        scene.pingAlpha[i] = 0
        continue
      }
      const k = ping.age / PING_LIFE
      scene.pingData.set([ping.x, ping.y, ping.z, ping.age * 1.15], i * 4)
      scene.pingAlpha[i] = Math.min(1, ping.age / 0.05) * (1 - k) * (1 - k)
    }
  }

  const addPing = (u: number, v: number) => {
    pings.unshift({ ...castRay(u, v), age: 0 })
    if (pings.length > MAX_PINGS) pings.pop()
  }

  const isEyeSettling = () =>
    Math.abs(eye.tx - eye.x) + Math.abs(eye.ty - eye.y) + Math.abs(eye.tf - eye.f) > 1e-4 ||
    Math.abs(eye.vx) + Math.abs(eye.vy) + Math.abs(eye.vf) > 1e-4

  return {
    scene,
    measureRoom,
    startSweep,
    updateScan,
    aimEye,
    updateEye,
    updateHover,
    updatePings,
    addPing,
    isEyeSettling
  }
}

export type ScanScene = ReturnType<typeof createScanScene>
