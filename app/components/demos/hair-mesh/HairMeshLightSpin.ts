// Slow light orbit around the model; runs its own rAF loop while enabled,
// leaving the on-demand render path untouched when disabled.
import type { HairMeshParams } from './HairMeshParams'

const LIGHT_SPIN_SPEED = 0.25 // rad/s, ~25s per revolution

interface LightSpinOptions {
  params: HairMeshParams
  isDisposed: () => boolean
  onSpin: () => void
}

export const createLightSpin = ({ params, isDisposed, onSpin }: LightSpinOptions) => {
  let isActive = false
  let previousNow = 0

  const tick = (now: number) => {
    if (!params.light.autoRotate || isDisposed()) {
      isActive = false
      previousNow = 0
      return
    }
    if (previousNow) {
      let rotation = params.light.rotation + LIGHT_SPIN_SPEED * ((now - previousNow) / 1000)
      if (rotation > Math.PI) rotation -= 2 * Math.PI // wrap to the slider's -PI..PI range
      params.light.rotation = rotation
      onSpin()
    }
    previousNow = now
    requestAnimationFrame(tick)
  }

  const start = () => {
    if (isActive || !params.light.autoRotate) return
    isActive = true
    previousNow = 0
    requestAnimationFrame(tick)
  }

  return { start }
}
