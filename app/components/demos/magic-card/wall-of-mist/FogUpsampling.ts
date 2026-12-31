import { exp, float, Fn, fwidth, getViewPosition, screenUV, vec2 } from 'three/tsl'
import type { Node, RTTNode, TextureNode } from 'three/webgpu'
import type { FogCameraUniforms, FogUniforms } from './FogUniforms'

interface FogUpsamplingInputs {
  uniforms: FogUniforms
  cameraUniforms: FogCameraUniforms
  sceneDepth: TextureNode
  lowResFogPass: RTTNode
}

// Joint Bilateral Upsampling (Kopf et al. 2007) — full-res depth guides a 5x5 gather over
// the low-res fog, so weights collapse across depth discontinuities and edges stay sharp.
// Unlike the example this takes no TSL arguments; it is built once, so the inputs are
// simply captured from scope.
export const createJointBilateralUpsamplingNode = ({
  uniforms,
  cameraUniforms,
  sceneDepth,
  lowResFogPass
}: FogUpsamplingInputs) => {
  const { resolutionScale, spatialSigma, depthSensitivity } = uniforms
  const { cameraProjectionMatrixInverse } = cameraUniforms

  // Positive view-space depth of the scene at a screen UV.
  const viewDepthAt = (uv: Node<'vec2'>) =>
    getViewPosition(uv, sceneDepth.sample(uv).r, cameraProjectionMatrixInverse)
      .z.negate()
      .max(0.001)

  const jointBilateralUpsampling = Fn(() => {
    const centerCoord = screenUV
    const centerDepth = viewDepthAt(centerCoord)

    const lowResTexel = fwidth(centerCoord).div(resolutionScale)

    const spatialSigmaFactor = float(-0.5).div(spatialSigma.mul(spatialSigma).max(0.01))
    const depthSigmaFactor = depthSensitivity.mul(depthSensitivity).mul(-0.5)

    const sumColor = float(0.0).toVar()
    const sumWeight = float(0.0).toVar()

    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        const offset = vec2(float(x), float(y))
        const spatialDistSq = offset.x.mul(offset.x).add(offset.y.mul(offset.y))
        const spatialWeight = exp(spatialDistSq.mul(spatialSigmaFactor))

        const sampleUV = centerCoord.add(offset.mul(lowResTexel))
        const sampleFog = lowResFogPass.sample(sampleUV)
        const sampleDepth = viewDepthAt(sampleUV)

        const depthDiff = sampleDepth.sub(centerDepth).div(centerDepth.max(0.1))
        const rangeWeight = exp(depthDiff.mul(depthDiff).mul(depthSigmaFactor))

        const totalWeight = spatialWeight.mul(rangeWeight)

        sumColor.addAssign(sampleFog.mul(totalWeight))
        sumWeight.addAssign(totalWeight)
      }
    }

    return sumColor.div(sumWeight.max(0.0001))
  })

  return jointBilateralUpsampling()
}
