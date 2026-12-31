import {
  attribute,
  float,
  instanceIndex,
  mix,
  normalGeometry,
  normalize,
  normalLocal,
  positionGeometry,
  positionLocal,
  smoothstep,
  varying
} from 'three/tsl'
import { MeshSSSNodeMaterial, MeshStandardNodeMaterial } from 'three/webgpu'
import type { MossLook } from './moss-look'
import type { MossSettings } from './moss-settings'
import { mossStems } from './moss-stems'

// How short the fuzz is on the youngest moss, as a share of its full height.
const YOUNG_FUZZ = 0.2
// Light barely reaches the foot of a moss carpet: how dark it is there.
const FOOT_SHADE = 0.3

/**
 * The cushion body: the dense, dark tangle of old stems under the fuzz. It shows only in the
 * gaps between stems, so it stays rough and deep in shade.
 */
export const createBodyMaterial = (look: MossLook) => {
  const material = new MeshStandardNodeMaterial()
  material.colorNode = look.rootColor.mul(FOOT_SHADE)
  material.roughnessNode = float(0.95)
  material.metalness = 0
  return material
}

/**
 * The fuzz: the body's triangles drawn again once per shell (instances of one indirect
 * draw), each pushed further out along the normal, and cut down to the stems crossing it
 * (moss-stems.ts). Thin edge moss gets shorter fuzz, so it never floats off the model.
 *
 * Moss leaves are one cell thick, so it uses Barré-Brisebois & Bouchard's fast translucency
 * ("Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look",
 * GDC 2011): moss growing on the shaded side glows yellow-green where light comes through
 * its rim from behind.
 */
export const createShellMaterial = (look: MossLook, settings: MossSettings) => {
  const material = new MeshSSSNodeMaterial()

  // The normal's fourth value is the mesher's maturity: how thick the moss is around here.
  const maturityInVertex = attribute('normal', 'vec4').w
  const layerInVertex = instanceIndex.toFloat().add(1).div(settings.fuzzLayers)
  const lift = look.fuzzHeight.mul(mix(YOUNG_FUZZ, 1, maturityInVertex)).mul(layerInVertex)
  material.positionNode = positionLocal.add(normalLocal.mul(lift))

  // The fragment stage has no instance index; the shell's place comes through a varying.
  const layer = varying(layerInVertex, 'vMossLayer')
  const maturity = varying(maturityInVertex, 'vMossMaturity')
  // positionGeometry is the unlifted body position: the stem's root, the same on every shell.
  const stems = mossStems(positionGeometry, normalize(normalGeometry), layer, maturity, look)

  const tone = mix(look.rootColor, look.tipColor, smoothstep(0.15, 1, layer))
  const footShade = mix(FOOT_SHADE, 1, layer)
  material.colorNode = tone.mul(footShade).mul(stems.shade.mul(0.3).add(0.85))
  material.opacityNode = stems.coverage
  // Coverage, not blending: fractional stems become MSAA coverage, so shells stay opaque
  // and sorted by depth.
  material.alphaToCoverage = true
  material.roughnessNode = look.roughness
  material.metalness = 0

  material.thicknessColorNode = look.translucencyColor
  material.thicknessAttenuationNode = look.translucency.mul(0.3)
  material.thicknessDistortionNode = float(0.3)
  material.thicknessAmbientNode = float(0.03)
  material.thicknessPowerNode = float(2.5)
  material.thicknessScaleNode = float(3)

  return material
}
