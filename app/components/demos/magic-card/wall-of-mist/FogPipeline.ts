import { pass, rtt, screenUV } from 'three/tsl'
import { gaussianBlur } from 'three/addons/tsl/display/GaussianBlurNode.js'
import {
  RedFormat,
  RenderPipeline,
  UnsignedByteType,
  type Camera,
  type Data3DTexture,
  type Scene,
  type PixelFormat,
  type TextureDataType,
  type WebGPURenderer
} from 'three/webgpu'
import { createVolumetricFogNode } from './FogRaymarch'
import { createFogCameraUniforms, createFogUniforms } from './FogUniforms'
import { createJointBilateralUpsamplingNode } from './FogUpsampling'

/**
 * `@types/three` is pinned to 0.184 while `three` is 0.186, because the 0.186 types break
 * TresJS's `:position="[x, y, z]"` array shorthand — swapping them in errors out both
 * `MagicCardView.vue` and `SmokeBanks.vue`. Its `RTTNode` declaration predates the three
 * members used below, all of which exist at runtime in 0.186 and are declared by 0.186's
 * own types. These two shapes mirror that upstream declaration rather than widening
 * anything; drop them if the pin is ever lifted.
 */
interface FogBufferOptions {
  type: TextureDataType
  format?: PixelFormat
  resolutionScale?: number
}

interface ResizableRTTNode {
  setResolutionScale(scale: number): this
}

export type FogDenoiser = 'jbu' | 'gaussian' | 'raw'

export type FogPipeline = ReturnType<typeof createFogPipeline>

interface FogPipelineOptions {
  renderer: WebGPURenderer
  scene: Scene
  camera: Camera
  noiseTexture: Data3DTexture
}

/**
 * Post-processing volumetric cloud fog, ported from the three.js
 * `webgpu_postprocessing_fog` example.
 *
 * The scene pass gives colour and depth; FogRaymarch.ts marches the fog through a
 * horizontal slab from that depth. The march runs into a reduced-resolution buffer and
 * FogUpsampling.ts brings it back to full resolution by Joint Bilateral Upsampling, which
 * uses full-res depth as a guide so the fog does not bleed across object silhouettes.
 */
export const createFogPipeline = ({
  renderer,
  scene,
  camera,
  noiseTexture
}: FogPipelineOptions) => {
  const uniforms = createFogUniforms()
  const cameraUniforms = createFogCameraUniforms(camera)
  const { resolutionScale, cloudTime, fogColor, blurRadius } = uniforms

  const scenePass = pass(scene, camera)
  const sceneColor = scenePass.getTextureNode('output')
  const sceneDepth = scenePass.getTextureNode('depth')

  const volumetricFog = createVolumetricFogNode({ uniforms, cameraUniforms, sceneDepth, noiseTexture })

  // Declared as a const rather than inlined so `format` and `resolutionScale` survive the
  // narrower pinned `RTTNodeOptions` — excess-property checking only fires on fresh literals.
  const fogBufferOptions: FogBufferOptions = {
    type: UnsignedByteType,
    format: RedFormat,
    resolutionScale: resolutionScale.value
  }

  const lowResFogPass = rtt(volumetricFog, null, null, fogBufferOptions)

  // All three branches must resolve to a float. The fog buffer is single-channel, so the two
  // that sample it come back as a vec4 of (fog, 0, 0, 1) and need .r taken off them —
  // handing that vec4 to mix() as the blend factor would interpolate per channel and leave
  // green and blue unfogged.
  const denoisers = {
    jbu: createJointBilateralUpsamplingNode({ uniforms, cameraUniforms, sceneDepth, lowResFogPass }),
    gaussian: gaussianBlur(lowResFogPass, blurRadius).r,
    raw: lowResFogPass.sample(screenUV).r
  }

  const renderPipeline = new RenderPipeline(renderer)

  const setDenoiser = (mode: FogDenoiser) => {
    // `a.mix(b, c)` is `mix(b, c, a)` in TSL, so this lerps the scene toward the fog colour
    // by the fog amount.
    renderPipeline.outputNode = denoisers[mode].mix(sceneColor.rgb, fogColor)
    renderPipeline.needsUpdate = true
  }

  const setResolutionScale = (value: number) => {
    resolutionScale.value = value
    ;(lowResFogPass as unknown as ResizableRTTNode).setResolutionScale(value)
  }

  setDenoiser('jbu')

  return {
    uniforms,
    render: () => renderPipeline.render(),
    advance: (delta: number) => {
      cloudTime.value += delta * uniforms.cloudSpeed.value
    },
    setDenoiser,
    setResolutionScale,
    dispose: () => renderPipeline.dispose()
  }
}
