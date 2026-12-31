import gsap from 'gsap'

type TweenTarget = gsap.TweenTarget
import { prefersReducedMotion } from '@/utils/motion'

export const showText = (elem: TweenTarget) => {
  const tl = gsap.timeline()

  if (prefersReducedMotion()) {
    return tl.set(elem, { yPercent: 0 })
  }

  return tl.from(elem, {
    yPercent: 200,
    ease: 'Power3.out',
    stagger: 0.01,
    duration: 0.75,
    delay: 0
  })
}

export const fadeInText = (elem: TweenTarget) => {
  const tl = gsap.timeline()

  if (prefersReducedMotion()) {
    return tl.set(elem, { opacity: 1 })
  }

  return tl.from(elem, {
    opacity: 0,
    ease: 'power2.out',
    duration: 0.6,
    // Starts partway through the card's 0.65s scale-in, so the fade reads.
    delay: 0.2
  })
}

export const appear = (elem: TweenTarget) => {
  const tl = gsap.timeline()

  if (prefersReducedMotion()) {
    return tl.set(elem, { opacity: 1 })
  }

  return tl.to(elem, {
    opacity: 1,
    duration: 1
  })
}
