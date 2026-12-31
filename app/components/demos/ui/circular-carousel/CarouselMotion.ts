import { clamp, easeOut, easeOutQuint, INTRO_LENGTH, nearestStepAngle, SETTLE_SPEED, SPRING, wrapDegrees } from './CarouselMath'
import type { CarouselSettings, CarouselState, IntroPose } from './CarouselTypes'

export const getIntroPose = (state: CarouselState, elapsed: number, landing: number): IntroPose => {
  if (!state.intro) return { radius: 1, lift: 0 }
  const type = state.intro.type
  const reach = Math.abs(wrapDegrees(landing + state.angle))
  if (type === 'assemble') {
    const delay = (reach / 180) * 420
    const p = easeOut(clamp((elapsed - delay) / 1080, 0, 1))
    return { radius: 1 + 0.6 * (1 - p), lift: 0 }
  }
  if (type === 'rise') {
    const delay = (reach / 180) * 480
    const p = easeOutQuint(clamp((elapsed - delay) / 900, 0, 1))
    return { radius: 1, lift: (1 - p) * state.drop }
  }
  if (type === 'spin') {
    const p = easeOut(clamp(elapsed / INTRO_LENGTH.spin, 0, 1))
    return { radius: 1 + 0.28 * (1 - p), lift: 0 }
  }
  return { radius: 1, lift: 0 }
}

const advanceIntro = (state: CarouselState, s: CarouselSettings, ready: boolean, now: number) => {
  if (state.introDone || !ready) return
  if (!state.intro) {
    if (s.intro === 'none') state.introDone = true
    else state.intro = { type: s.intro, start: now }
  }
  if (state.intro && now - state.intro.start >= INTRO_LENGTH[state.intro.type]) {
    state.intro = null
    state.introDone = true
  }
}

// Critically damped spring towards `state.target`, integrated in small sub-steps.
const springToTarget = (state: CarouselState, target: number, dt: number) => {
  let remaining = dt
  const damping = 2 * Math.sqrt(SPRING)
  while (remaining > 0) {
    const h = Math.min(remaining, 1 / 240)
    const accel = SPRING * (target - state.angle) - damping * state.velocity
    state.velocity += accel * h
    state.angle += state.velocity * h
    remaining -= h
  }
  if (Math.abs(target - state.angle) < 0.004 && Math.abs(state.velocity) < 0.03) {
    state.angle = target
    state.velocity = 0
    state.target = null
  }
}

const advanceStepAutoplay = (state: CarouselState, s: CarouselSettings, paused: boolean, now: number) => {
  if (s.autoplay !== 'step' || paused || state.intro || !state.introDone) {
    state.stepAt = 0
    return false
  }
  if (!state.stepAt) state.stepAt = now + s.interval * 1000
  if (now >= state.stepAt) {
    state.target = (state.target ?? nearestStepAngle(state.angle, s.step)) + s.step * state.dir
    state.stepAt = now + s.interval * 1000
  }
  return true
}

// Eases the pointer parallax; returns true while it is still moving.
const advanceParallax = (state: CarouselState, s: CarouselSettings, dt: number) => {
  const ease = 1 - Math.exp(-dt / 0.35)
  const aimYaw = state.pointer.inside ? state.pointer.x * s.parallax * 9 : 0
  const aimPitch = state.pointer.inside ? -state.pointer.y * s.parallax * 6 : 0
  state.yaw += (aimYaw - state.yaw) * ease
  state.pitch += (aimPitch - state.pitch) * ease
  return Math.abs(aimYaw - state.yaw) > 0.01 || Math.abs(aimPitch - state.pitch) > 0.01
}

// Whether autoplay is on hold: the visitor has the keyboard focus or a finger on it, hovers
// it with the mouse, drags it, or moved it a moment ago. (Pausing in the settings menu turns
// the autoplay off altogether, see UseCarouselLayout.ts.)
export const isAutoplayHeld = (state: CarouselState, s: CarouselSettings, now: number) =>
  (s.pauseOnHover && state.hover) ||
  state.drag ||
  state.focused ||
  state.touching ||
  now < state.holdUntil

// Steps the ring's angle one frame forward. Returns true while anything is still moving,
// so the loop knows whether to schedule another frame.
export const advanceCarouselMotion = (
  state: CarouselState,
  s: CarouselSettings,
  ready: boolean,
  dt: number,
  now: number
) => {
  advanceIntro(state, s, ready, now)

  const paused = isAutoplayHeld(state, s, now)
  const cruise = s.autoplay === 'drift' && !paused && !state.intro ? s.speed * state.dir : 0
  let busy = Boolean(state.intro) || state.drag

  if (state.drag || state.intro) {
    state.velocity = state.drag ? state.velocity : 0
  } else if (state.target !== null) {
    springToTarget(state, state.target, dt)
    busy = true
  } else {
    const tau = 0.18 + s.momentum * 1.5
    state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / tau))
    state.angle += state.velocity * dt
    if (cruise === 0 && s.snap && Math.abs(state.velocity) < SETTLE_SPEED) {
      state.target = nearestStepAngle(state.angle, s.step)
    }
    busy = busy || cruise !== 0 || Math.abs(state.velocity) > 0.01 || state.target !== null
  }

  if (advanceStepAutoplay(state, s, paused, now)) busy = true
  if (now < state.holdUntil) busy = true
  if (advanceParallax(state, s, dt)) busy = true
  return busy
}
