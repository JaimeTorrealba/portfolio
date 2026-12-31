import {
  float,
  Fn,
  getViewPosition,
  interleavedGradientNoise,
  Loop,
  screenCoordinate,
  screenUV,
  texture3D,
  vec3,
  vec4
} from 'three/tsl'
import type { Data3DTexture, Node, TextureNode } from 'three/webgpu'
import type { FogCameraUniforms, FogUniforms } from './FogUniforms'

interface FogRaymarchInputs {
  uniforms: FogUniforms
  cameraUniforms: FogCameraUniforms
  sceneDepth: TextureNode
  noiseTexture: Data3DTexture
}

// The fog amount per pixel: depth is reconstructed into world space so a ray can be marched
// through a horizontal fog slab, sampling a 3D noise texture for density, then combined
// with plain distance fog. Built once, so its inputs are captured from scope.
export const createVolumetricFogNode = ({
  uniforms,
  cameraUniforms,
  sceneDepth,
  noiseTexture
}: FogRaymarchInputs) => {
  const { steps, fogDensity, heightFalloff, fogHeight, groundLevel } = uniforms
  const { cloudScale, cloudThreshold, cloudTime, maxRayDist, rangeFogNear, rangeFogFar } = uniforms
  const { cameraWorldMatrix, cameraProjectionMatrixInverse, cameraPosition } = cameraUniforms

  // Density of the cloud volume at a world position: two noise octaves drifting against
  // each other, the second warped by the first, faded out toward the top of the slab.
  const sampleCloudDensity = Fn(([pos]: [Node<'vec3'>]) => {
    const t = cloudTime
    const p = vec3(pos.mul(cloudScale)).toVar()

    const wind1 = vec3(t.mul(0.3), t.mul(0.05), t.mul(0.2))
    const n1 = texture3D(noiseTexture, p.add(wind1)).r

    const wind2 = vec3(t.negate().mul(0.15), t.mul(0.1), t.mul(0.08))
    const p2 = p.mul(2.2).add(vec3(1.7, 0.9, 2.5)).add(wind2).add(n1.mul(0.5))
    const n2 = texture3D(noiseTexture, p2).r.mul(0.5)

    const noise3D = n1.add(n2)

    const relHeight = pos.y.sub(groundLevel).div(fogHeight.max(0.01))
    const heightFactor = float(1.0).sub(relHeight).clamp(0.0, 1.0).pow(heightFalloff)

    return noise3D.sub(cloudThreshold).max(0.0).mul(heightFactor)
  })

  const volumetricFogPass = Fn(() => {
    const depth = sceneDepth.sample(screenUV).r
    const viewPos = getViewPosition(screenUV, depth, cameraProjectionMatrixInverse)
    const targetWorldPos = cameraWorldMatrix.mul(vec4(viewPos, 1.0)).xyz

    const rayVector = targetWorldPos.sub(cameraPosition)
    const surfaceDist = rayVector.length()
    const rayDir = rayVector.normalize()

    // Clip the ray to the fog slab so every step is spent inside the volume.
    const fogBottomY = groundLevel
    const fogTopY = groundLevel.add(fogHeight)

    const dirY = rayDir.y
      .greaterThanEqual(0.0)
      .select(rayDir.y.max(0.00001), rayDir.y.min(-0.00001))
    const t0 = fogBottomY.sub(cameraPosition.y).div(dirY)
    const t1 = fogTopY.sub(cameraPosition.y).div(dirY)

    const tStart = t0.min(t1).max(0.0)
    const tEnd = t0.max(t1).min(surfaceDist).min(tStart.add(maxRayDist))
    const marchDist = tEnd.sub(tStart).max(0.0)

    const stepSize = marchDist.div(float(steps))
    const stepVector = rayDir.mul(stepSize)

    // Jittering the first step trades banding for noise, which the denoiser then cleans up.
    const ditherOffset = interleavedGradientNoise(screenCoordinate.xy)
    const positionRay = cameraPosition
      .add(rayDir.mul(tStart))
      .add(stepVector.mul(ditherOffset))
      .toVar()

    const accumulation = float(0.0).toVar()

    // Object form rather than `Loop(steps, ...)`: `steps` is a uniform node, and the bare
    // form is typed to accept only a plain number.
    Loop({ start: 0, end: steps }, () => {
      accumulation.addAssign(sampleCloudDensity(positionRay).mul(stepSize).mul(fogDensity))
      positionRay.addAssign(stepVector)
    })

    // Beer-Lambert transmittance.
    const cloudFog = float(1.0).sub(accumulation.negate().exp())

    // Background pixels carry depth 1.0, so their surfaceDist is the camera far plane,
    // which is far beyond any sane rangeFogFar — left ungated, linear fog clamps to 1.0
    // across the whole sky and erases the environment map. Distance fog is for geometry;
    // the horizon is the volumetric layer's job.
    const rangeFog = depth
      .lessThan(0.9999)
      .select(
        surfaceDist
          .sub(rangeFogNear)
          .div(rangeFogFar.sub(rangeFogNear).max(0.001))
          .clamp(0.0, 1.0),
        float(0.0)
      )

    return cloudFog.max(rangeFog)
  })

  return volumetricFogPass()
}
