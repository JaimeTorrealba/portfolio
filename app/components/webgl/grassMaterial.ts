// The node graph of the grass blades (components/webgl/components/Grass.vue): where each
// vertex of each instanced blade goes (scatter, wind lean, scroll and wrap), its colour with
// canopy occlusion, and its normal.
import {
  abs,
  cos,
  Discard,
  Fn,
  If,
  instanceIndex,
  mix,
  mod,
  modelWorldMatrix,
  normalize,
  sin,
  smoothstep,
  varying,
  vec2,
  vec3,
  vec4,
  vertexIndex
} from 'three/tsl'
import type { MeshStandardNodeMaterial, UniformNode } from 'three/webgpu'
import type { Vector2, Vector3, Vector4 } from 'three'
import { bezier, easeOut, hash, hash21, noise, remap, rotateAxis, rotateY } from './grassNodes'

export interface GrassUniforms {
  uTime: UniformNode<'float', number>
  uTimeMove: UniformNode<'float', number>
  // x = segments, y = patch size, z = blade width, w = blade height
  uGrassParams: UniformNode<'vec4', Vector4>
  // x = root brightness, y = height fraction over which light recovers.
  uGrassAO: UniformNode<'vec2', Vector2>
  // x = noise spatial scale, y = lean strength, z = per-blade lean spread,
  // w = how fast gust fronts sweep along the wind direction.
  uWind: UniformNode<'vec4', Vector4>
  // x = steady push, y = gust variation, z = direction in radians.
  uWindMix: UniformNode<'vec3', Vector3>
  uWindTime: UniformNode<'float', number>
}

// forwardScale: the patch is stretched along Z by this much (GRASS_FORWARD_SCALE).
export const applyGrassNodes = (
  material: MeshStandardNodeMaterial,
  { uTime, uTimeMove, uGrassParams, uGrassAO, uWind, uWindMix, uWindTime }: GrassUniforms,
  GRASS_FORWARD_SCALE: number
) => {
  const vGrassData = varying(vec4(), 'vGrassData')
  const vNormal = varying(vec3(), 'vNormal')

  material.positionNode = Fn(() => {
    const PI = vec2(3.14159, 0.0).x
    const grassSegments = uGrassParams.x
    const grassVertices = grassSegments.add(1.0).mul(2.0)
    const grassPatchSize = uGrassParams.y
    const grassWidth = uGrassParams.z
    const grassHeight = uGrassParams.w

    const hashedInstanceID = hash21(instanceIndex.toFloat()).mul(2.0).sub(1.0)
    const forwardScale = vec2(GRASS_FORWARD_SCALE, 0.0).x
    const grassOffset = vec3(hashedInstanceID.x, 0.0, hashedInstanceID.y.mul(forwardScale)).mul(
      grassPatchSize
    )

    const grassBladeWorldPos = modelWorldMatrix.mul(vec4(grassOffset, 1.0)).xyz
    const hashVal = hash(grassBladeWorldPos)

    // Hoisted: the wind below needs to know where this blade actually stands, not
    // just which instance it is. Both grass meshes sit at z = 0, so the wrap applied
    // to the local offset lands on the same number in world space.
    const range = grassPatchSize.mul(forwardScale).mul(2.0)
    const halfRange = range.mul(0.5)
    const scrollSpeed = vec2(2.0, 0.0).x
    const bladeWrappedZ = mod(
      grassBladeWorldPos.z.add(uTimeMove.mul(scrollSpeed)).add(halfRange),
      range
    ).sub(halfRange)

    const angle = remap(hashVal.x, -1.0, 1.0, PI.negate(), PI)

    const vertFB_ID = mod(vertexIndex.toFloat(), grassVertices.mul(2.0))
    const vertID = mod(vertFB_ID, grassVertices)

    const xSide = mod(vertID, 2.0)
    const heightPercent = vertID.sub(xSide).div(grassSegments.mul(2.0))

    const width = grassWidth.mul(easeOut(vec2(1.0, 0.0).x.sub(heightPercent), 0.5))
    const heightJitter = remap(hashVal.z, -1.0, 1.0, 0.8, 1.2)
    const height = grassHeight.mul(heightJitter)

    const x = xSide.sub(0.5).mul(width)

    const stiffness = vec2(1.0, 0.0).x

    // Sampled at where the blade actually stands (bladeWrappedZ), not at its fixed
    // instance offset. Sampling the offset glued each blade's wind value to the blade,
    // so the pattern could only ever be dragged toward the camera at the scroll speed.
    // Anchoring it to the corridor instead lets the grass travel through the wind, and
    // lets the gusts move on their own terms.
    const windAngle = uWindMix.z
    // rotateAxis about this axis by a positive angle tilts toward pushDir: axis X
    // (angle 0) leans -Z, axis Z (angle PI/2) leans +X.
    const windAxis = vec3(cos(windAngle), 0.0, sin(windAngle))
    const pushDir = vec2(sin(windAngle), cos(windAngle).negate())

    // Subtracting the travel offset marches the fronts along pushDir, so they sweep
    // the way the wind is actually blowing. The third noise coord is time, so the
    // gusts also change shape instead of sliding across as rigid blobs.
    const windSample = vec2(grassBladeWorldPos.x, bladeWrappedZ)
      .sub(pushDir.mul(uWind.w.mul(uWindTime)))
      .mul(uWind.x)
    const windStrength = noise(vec3(windSample, uTime)).mul(uWindMix.y).add(uWindMix.x)

    const windLeanAngle = windStrength.mul(uWind.y).mul(heightPercent).mul(stiffness)

    const randomLeanAnimation = noise(vec3(grassBladeWorldPos.xz, uTime.mul(4.0))).mul(
      windStrength.add(0.125)
    )
    const leanFactor = remap(hashVal.y, -1.0, 1.0, uWind.z.negate(), uWind.z).add(randomLeanAnimation)

    const p1 = vec3(0.0)
    const p2 = vec3(0.0, 0.33, 0.0)
    const p3 = vec3(0.0, 0.66, 0.0)
    const p4 = vec3(0.0, cos(leanFactor), sin(leanFactor))
    const curve = bezier(p1, p2, p3, p4, heightPercent)

    const y = curve.y.mul(height)
    const z = curve.z.mul(height)

    const grassMat = rotateAxis(windAxis, windLeanAngle).mul(rotateY(angle))
    const grassLocalPosition = grassMat.mul(vec3(x, y, z)).add(grassOffset)

    const scrolledZ = grassLocalPosition.z.add(uTimeMove.mul(scrollSpeed))
    const wrappedZ = mod(scrolledZ.add(halfRange), range).sub(halfRange)
    const wrappedPosition = vec3(grassLocalPosition.x, grassLocalPosition.y, wrappedZ)

    const fadeMargin = halfRange.mul(0.55)
    const distFromEdge = halfRange.sub(abs(wrappedZ))
    const edgeFade = smoothstep(0.0, fadeMargin, distFromEdge)

    vNormal.assign(normalize(grassMat.mul(vec3(0.0, 1.0, 0.0))))
    vGrassData.assign(vec4(xSide.sub(0.5), heightPercent, xSide, edgeFade))

    return wrappedPosition
  })()

  material.colorNode = Fn(() => {
    const grassX = vGrassData.x
    const heightPercent = vGrassData.y
    const gray = mix(vec3(0.15), vec3(0.5), heightPercent.mul(0.5))
    const baseColour = mix(gray.mul(1.3), gray, smoothstep(0.5, 0.0, abs(grassX)))
    const alpha = vGrassData.w
    If(alpha.lessThan(0.01), () => {
      Discard()
    })

    // In a dense sward the blades occlude each other long before ground level, so
    // hardly any skylight reaches the root. The gradient above only shifts value
    // across the blade, which left every blade evenly lit root to tip and made the
    // whole field read as one flat wall rather than something with depth in it.
    const canopyAO = mix(uGrassAO.x, 1.0, smoothstep(0.0, uGrassAO.y, heightPercent))

    return vec4(baseColour.mul(canopyAO), alpha)
  })()

  material.normalNode = normalize(vNormal)
}
