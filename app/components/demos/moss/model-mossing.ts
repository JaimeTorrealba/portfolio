import { Mesh, type Material, type Object3D } from 'three'
import {
  float,
  materialColor,
  materialRoughness,
  mix,
  mx_fractal_noise_float,
  normalWorld,
  positionWorld,
  smoothstep
} from 'three/tsl'
import type { Node, WebGPURenderer } from 'three/webgpu'
import { mossDensityAt, readMossField } from './moss-field'
import type { MossGrid } from './moss-grid'
import type { MossLook } from './moss-look'
import { mossCover, type PlacementContext } from './moss-placement'

// Water darkens a surface by filling its pores with something closer to its own refractive
// index, so less light scatters back out (Lekner & Dorf, "Why Some Things Are Darker When
// Wet", 1988) — and the film on top makes it glossier. Moss holds a lot of water.
const DAMP_DARKENING = 0.55
const DAMP_GLOSS = 0.45
const FILM_ROUGHNESS = 0.9

// The material accessors are typed without a node type, so they come without operators.
const baseColor = materialColor as unknown as Node<'vec3'>
const baseRoughness = materialRoughness as unknown as Node<'float'>

export interface MossingContext extends PlacementContext {
  grid: MossGrid
  look: MossLook
}

/**
 * The film of young moss and algae that spreads past the cushions: wherever the model could
 * hold moss, broken into blotches that join up as `film` rises. Uses the same placement as
 * the moss body, so it follows the light too.
 */
const filmCover = (context: MossingContext) => {
  const cover = mossCover(positionWorld, normalWorld, context, 4)
  const reach = cover.mul(context.settings.film)
  const blotches = mx_fractal_noise_float(positionWorld.mul(14), 4, 2, 0.5).mul(0.5).add(0.5)
  const cutoff = float(1).sub(reach)
  return smoothstep(cutoff, cutoff.add(0.2), blotches)
}

/** Fine mottling inside the film, so it reads as growth rather than paint. */
const filmColor = (context: MossingContext) => {
  const mottle = mx_fractal_noise_float(positionWorld.mul(90), 3, 2, 0.5).mul(0.5).add(0.5)
  return context.look.filmColor.mul(mix(0.6, 1.25, mottle))
}

/**
 * The damp band: where the model is close to the moss. The density falls off over a blob's
 * radius past the moss's surface, so it already says "near the moss".
 */
const dampBand = (context: MossingContext) => {
  const density = mossDensityAt(positionWorld, context.grid, readMossField(context.grid))
  const proximity = density.div(context.grid.uniforms.threshold)
  return smoothstep(0.05, 0.8, proximity).mul(context.settings.dampness)
}

const mossMaterial = (
  material: Material,
  renderer: WebGPURenderer,
  nodes: { film: Node<'float'>; damp: Node<'float'>; filmColor: Node<'vec3'> }
) => {
  const mossed = renderer.library.fromMaterial(material)
  if (!mossed || !('colorNode' in mossed)) return material

  const dampColor = baseColor.mul(mix(float(1), float(DAMP_DARKENING), nodes.damp))
  mossed.colorNode = mix(dampColor, nodes.filmColor, nodes.film)

  if ('roughnessNode' in mossed) {
    const dampRoughness = baseRoughness.mul(mix(float(1), float(DAMP_GLOSS), nodes.damp))
    mossed.roughnessNode = mix(dampRoughness, float(FILM_ROUGHNESS), nodes.film)
  }

  material.dispose()
  return mossed
}

/**
 * Gives every material of the model the moss's marks: a green film around the cushions, and
 * a darker, glossier damp band where the moss holds water against it. The materials are
 * swapped for their node equivalents (as the renderer would do anyway) with the colour and
 * roughness wrapped, so maps and everything else carry over.
 */
export const mossModel = (model: Object3D, renderer: WebGPURenderer, context: MossingContext) => {
  const nodes = {
    film: filmCover(context),
    damp: dampBand(context),
    filmColor: filmColor(context)
  }

  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.material = Array.isArray(object.material)
      ? object.material.map((material) => mossMaterial(material, renderer, nodes))
      : mossMaterial(object.material, renderer, nodes)
  })
}
