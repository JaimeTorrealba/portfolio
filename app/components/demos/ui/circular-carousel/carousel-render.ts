import { clamp, easeOut, INTRO_LENGTH, TO_RAD, wrapDegrees } from './carousel-math'
import { getIntroPose } from './carousel-motion'
import type { CarouselElements, CarouselRuntime, CarouselSettings, CarouselState } from './carousel-types'

const getIntroSpinOffset = (state: CarouselState, elapsed: number) => {
  if (state.intro?.type === 'spin') {
    const p = easeOut(clamp(elapsed / INTRO_LENGTH.spin, 0, 1))
    return -300 * state.dir * (1 - p)
  }
  if (state.intro?.type === 'assemble') {
    const p = easeOut(clamp(elapsed / INTRO_LENGTH.assemble, 0, 1))
    return -32 * state.dir * (1 - p)
  }
  return 0
}

const placeCamera = (elements: CarouselElements, state: CarouselState, s: CarouselSettings, angle: number, R: number) => {
  const { camera, ring } = elements
  if (s.axis === 'x') {
    camera.style.transform = `translate3d(0, 0, ${-R}px) rotateY(${s.tilt + state.yaw}deg) rotateX(${state.pitch}deg)`
    ring.style.transform = `rotateX(${-angle}deg)`
  } else if (s.layout.inward) {
    camera.style.transform = `translate3d(0, 0, ${s.perspective - 1}px) rotateX(${s.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`
    ring.style.transform = `rotateY(${angle}deg)`
  } else {
    camera.style.transform = `translate3d(0, 0, ${-R}px) rotateX(${s.tilt + state.pitch}deg) rotateY(${state.yaw}deg)`
    ring.style.transform = `rotateY(${angle}deg)`
  }
}

const buildCardTransform = (s: CarouselSettings, base: number, angle: number, r: number, lift: number) => {
  let transform: string
  if (s.axis === 'x') {
    transform = `rotateX(${-base}deg) translateZ(${r}px)`
  } else if (s.layout.inward) {
    transform = `rotateY(${base}deg) translateZ(${-r}px)`
  } else {
    transform = `rotateY(${base}deg) translateZ(${r}px)`
    if (s.layout.billboard) transform += ` rotateY(${-(base + angle)}deg)`
  }
  if (lift) transform += s.axis === 'x' ? ` translateX(${lift}px)` : ` translateY(${lift}px)`
  return transform
}

const placeCards = (runtime: CarouselRuntime, s: CarouselSettings, angle: number, R: number, elapsed: number) => {
  for (let index = 0; index < s.count; index++) {
    const card = runtime.cardRefs[index]
    if (!card) continue
    const base = index * s.step
    const pose = getIntroPose(runtime.state, elapsed, base)
    card.style.transform = buildCardTransform(s, base, angle, R * pose.radius, pose.lift)

    const world = wrapDegrees(base + angle)
    const facing = Math.cos(world * TO_RAD)
    if (s.layout.inward) card.style.visibility = Math.abs(world) > 86 ? 'hidden' : ''
    const fade = s.depthFade * Math.pow((1 - facing) / 2, 1.25)
    card.style.setProperty('--cc-depth', fade.toFixed(3))
  }
}

// Writes this frame's transforms straight to the DOM, then reports which card faces front.
export const renderCarouselFrame = (
  runtime: CarouselRuntime,
  elements: CarouselElements,
  s: CarouselSettings,
  now: number,
  syncActiveIndex: (index: number) => void
) => {
  const { state } = runtime
  const elapsed = state.intro ? now - state.intro.start : 0
  const swell = 1 + s.stretch * 0.12 * Math.min(1, Math.abs(state.velocity) / 420)
  const angle = state.angle + getIntroSpinOffset(state, elapsed)
  const R = s.radius * swell

  placeCamera(elements, state, s, angle, R)
  placeCards(runtime, s, angle, R, elapsed)
  syncActiveIndex(((Math.round(-state.angle / s.step) % s.count) + s.count) % s.count || 0)
}
