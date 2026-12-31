import {
  ArrowHelper,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Vector3,
  type Sphere
} from 'three'
import { uniform } from 'three/tsl'

/**
 * One directional light — the only light that decides where moss grows: it grows on the
 * side turned away from it, and in the shadows it casts. A hemisphere fill lights the
 * shaded side so the moss can be seen, but plays no part in where it grows.
 */
export const createMossLighting = () => {
  const light = new DirectionalLight('#fff3df', 3)
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.bias = -0.0004
  light.shadow.normalBias = 0.02

  const fill = new HemisphereLight('#c4d6e4', '#3d3527', 0.9)

  // Points from the light to the model, so it's clear which side the moss avoids.
  const arrow = new ArrowHelper(new Vector3(0, -1, 0), new Vector3(), 1, '#ffd479')

  // Degrees: elevation above the horizon (negative is from below), and compass direction.
  const angles = { height: 35, direction: 130 }
  // Unit vector towards the light, as the GPU build and the model's shading read it.
  const toLight = uniform(new Vector3(0, 1, 0))
  let lastBounds: Sphere | null = null

  const aimArrow = (bounds: Sphere) => {
    const length = bounds.radius * 0.9
    arrow.position.copy(bounds.center).addScaledVector(toLight.value, bounds.radius * 1.9)
    arrow.setDirection(toLight.value.clone().negate())
    arrow.setLength(length, length * 0.2, length * 0.1)
  }

  const frameShadow = (bounds: Sphere) => {
    const shadowCamera = light.shadow.camera
    shadowCamera.left = -bounds.radius
    shadowCamera.right = bounds.radius
    shadowCamera.top = bounds.radius
    shadowCamera.bottom = -bounds.radius
    shadowCamera.near = bounds.radius
    shadowCamera.far = bounds.radius * 5
    shadowCamera.updateProjectionMatrix()
  }

  const placeLight = (bounds: Sphere | null = lastBounds) => {
    if (!bounds) return
    lastBounds = bounds

    toLight.value.setFromSphericalCoords(
      1,
      MathUtils.degToRad(90 - angles.height),
      MathUtils.degToRad(angles.direction)
    )
    light.target.position.copy(bounds.center)
    light.position.copy(bounds.center).addScaledVector(toLight.value, bounds.radius * 3)
    frameShadow(bounds)
    aimArrow(bounds)
  }

  const dispose = () => {
    light.dispose()
    fill.dispose()
    arrow.dispose()
  }

  return { light, fill, arrow, angles, toLight, placeLight, dispose }
}

export type MossLighting = ReturnType<typeof createMossLighting>
