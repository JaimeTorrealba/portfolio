import type { Vector3 } from 'three'
import { acos, clamp, degrees, dot, float, max, mx_noise_float, smoothstep } from 'three/tsl'
import type { Node, UniformNode } from 'three/webgpu'
import { skyExposure } from '../snow/sky-lookup'
import type { SkyMap } from '../snow/sky-maps'
import type { MossSettings } from './moss-settings'

export interface PlacementContext {
  settings: MossSettings
  // The model seen from the light, keeping the first surface hit in every texel.
  lightMap: SkyMap
  // Unit vector towards the light.
  toLight: UniformNode<'vec3', Vector3>
}

/**
 * 1 on faces turned away from the light, fading out `reach`° round from that side. Moss
 * needs to stay damp, and the side the light never reaches dries out last.
 */
const turnedAway = (normal: Node<'vec3'>, context: PlacementContext) => {
  const { settings, toLight } = context
  const fromShadedSide = degrees(acos(clamp(dot(normal, toLight).negate(), -1, 1)))
  const halfBand = settings.reachSoftness.mul(0.5)
  return float(1).sub(
    smoothstep(settings.reach.sub(halfBand), settings.reach.add(halfBand), fromShadedSide)
  )
}

/**
 * Faces turned to the light that another part of the model shades — the inside of a ring,
 * the underside of a ledge. The light map says whether the light reaches the point; faces
 * turned away are already covered above, so only those facing the light count here.
 */
const castShade = (
  position: Node<'vec3'>,
  normal: Node<'vec3'>,
  context: PlacementContext,
  tapCount: number
) => {
  const { settings, lightMap, toLight } = context
  const lit = skyExposure(position, lightMap, settings.shadeSoftness, tapCount)
  const facesLight = smoothstep(-0.05, 0.2, dot(normal, toLight))
  return float(1).sub(lit).mul(facesLight).mul(settings.shadowGrowth)
}

/** Bare patches: a low-frequency noise that knocks whole areas of moss out. */
const patchCover = (position: Node<'vec3'>, settings: MossSettings) =>
  clamp(mx_noise_float(position.mul(2.5)).mul(settings.patchiness.mul(1.6)).add(1), 0, 1)

/**
 * How much moss a point of the model can hold, 0..1: on the side away from the light and in
 * its shadows, broken by bare patches. The GPU build sizes the moss body by it, and the
 * model's shading uses it for the film of young moss around the cushions.
 */
export const mossCover = (
  position: Node<'vec3'>,
  normal: Node<'vec3'>,
  context: PlacementContext,
  tapCount: number
) =>
  max(turnedAway(normal, context), castShade(position, normal, context, tapCount)).mul(
    patchCover(position, context.settings)
  )
