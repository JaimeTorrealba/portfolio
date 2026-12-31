// CPU-side data preparation, ported from the original demo's InitRendering()
// (model rescaling, hair-mesh 3D textures, uv/uw/v textures, noise texture,
// head geometry). Differences from the original:
//  - RGB float data is padded to RGBA (Three.js has no RGBFormat)
//  - float textures use half floats (RGBA16F), matching the original internal formats
//  - triangle strips are converted to indexed triangle lists (Three only draws TRIANGLES)
import {
  hairmesh_bundleLayout as july_hairmesh_bundleLayout,
  hairmesh_bundles as july_hairmesh_bundles,
  hairmesh_bundleTexCoords as july_hairmesh_bundleTexCoords,
  hairmesh_texCoords as july_hairmesh_texCoords,
  hairmesh_verts as july_hairmesh_verts
} from './data/JulyHairmesh'
import {
  obj_indices as july_obj_indices,
  obj_normals as july_obj_normals,
  obj_texCoords as july_obj_texCoords,
  obj_vert_pos as july_obj_vert_pos
} from './data/JulyLow'
import { bakeHairmeshPositions } from './HairMeshCurveBake'
import { bakeTangentData, bakeUvData } from './HairMeshFrameBake'
import { computeVertLevels, generateBundleLayout, normalizeModelPositions } from './HairMeshLayout'
import { padRGBtoRGBA, toHalf } from './HairMeshMath'
import { makeHairmeshTexture3D, makeHeadGeometry, makeNoiseTexture, makeUvTexture } from './HairMeshTextures'
import type { BakedHairmeshData, HairmeshBakeInput, SceneData, SceneDataOptions, Vec3 } from './HairMeshTypes'

// Position-dependent texture data; re-run after the guide vertices are edited (see rebake).
const bakeTexData = (input: HairmeshBakeInput): BakedHairmeshData => {
  const { uwData, vData } = bakeTangentData(input)
  return {
    tex_hairmesh_data: bakeHairmeshPositions(input),
    tex_uv_data: bakeUvData(input),
    tex_uw_data: uwData,
    tex_v_data: vData
  }
}

const atlasWidthOf = (layout: number[][]) => layout.reduce((widest, row) => Math.max(widest, row.length), 0)

// w -> texture-coordinate mapping along the hair curve (w2t).
const createW2t = (maxLevel: number, depth: number) => (w: number): Vec3 => {
  const segment = Math.min(maxLevel - 1, Math.floor(maxLevel * w))
  const t = maxLevel * w - segment
  const t1 = (3 * segment + 0.5 + (1 - t) * t) / depth
  const t2 = (3 * (segment + 1) + 0.5 - (1 - t) * t) / depth
  return [t, t1, t2]
}

// Builds all GPU-side scene data from a hairmesh definition plus a base
// ("head") geometry. With no arguments this reproduces the original demo
// (hand-authored July head + hairmesh); pass overrides (e.g. produced by
// buildHairMeshFromGeometry) to grow hair from arbitrary geometry instead.
export const buildSceneData = ({
  hairmeshVerts = july_hairmesh_verts,
  hairmeshTexCoords = july_hairmesh_texCoords,
  hairmeshBundles = july_hairmesh_bundles,
  hairmeshBundleTexCoords = july_hairmesh_bundleTexCoords,
  hairmeshBundleLayout = july_hairmesh_bundleLayout,
  headPositions = july_obj_vert_pos,
  headNormals = july_obj_normals,
  headTexCoords = july_obj_texCoords,
  headIndices = july_obj_indices,
  headIndexMode = 'strip'
}: SceneDataOptions = {}): SceneData => {
  // The normalization mutates positions in place, so work on copies;
  // buildSceneData may run many times against the same source arrays.
  const verts = hairmeshVerts.map((v) => ({ p: [...v.p] as Vec3, w: v.w, prev: v.prev }))
  const positions = Array.from(headPositions)
  normalizeModelPositions(positions, verts)

  const { vertLevels, maxLevel } = computeVertLevels(verts, hairmeshBundles)
  const textureLayout = generateBundleLayout(hairmeshBundles, hairmeshBundleLayout)
  const height = textureLayout.length
  const width = atlasWidthOf(textureLayout)
  const depth = 3 * maxLevel + 1
  const bakeInput: HairmeshBakeInput = {
    verts,
    texCoords: hairmeshTexCoords,
    bundles: hairmeshBundles,
    bundleTexCoords: hairmeshBundleTexCoords,
    vertLevels,
    textureLayout,
    uvLayout: generateBundleLayout(hairmeshBundleTexCoords, hairmeshBundleLayout),
    maxLevel,
    width,
    height,
    depth
  }
  const baked = bakeTexData(bakeInput)

  const texelCountHM = width * height * depth
  const texelCountUVW = width * height * (maxLevel + 1)
  const texHairmesh = makeHairmeshTexture3D(toHalf(padRGBtoRGBA(baked.tex_hairmesh_data, texelCountHM)), width, height, depth)
  const texUW = makeHairmeshTexture3D(toHalf(baked.tex_uw_data), width, height, maxLevel + 1)
  const texV = makeHairmeshTexture3D(toHalf(padRGBtoRGBA(baked.tex_v_data, texelCountUVW)), width, height, maxLevel + 1)

  // Texture dimensions are topology-only, so a re-bake updates the data in place.
  const rebake = () => {
    const rebaked = bakeTexData(bakeInput)
    ;(texHairmesh.image.data as Uint16Array).set(toHalf(padRGBtoRGBA(rebaked.tex_hairmesh_data, texelCountHM)))
    texHairmesh.needsUpdate = true
    ;(texUW.image.data as Uint16Array).set(toHalf(rebaked.tex_uw_data))
    texUW.needsUpdate = true
    ;(texV.image.data as Uint16Array).set(toHalf(padRGBtoRGBA(rebaked.tex_v_data, texelCountUVW)))
    texV.needsUpdate = true
  }

  return {
    texHairmesh,
    texUV: makeUvTexture(baked.tex_uv_data, width, height),
    texUW,
    texV,
    texNoise: makeNoiseTexture(),
    headGeometry: makeHeadGeometry({ headPositions: positions, headNormals, headTexCoords, headIndices, headIndexMode }),
    maxLevel,
    texWidth: width,
    texHeight: height,
    texDepth: depth,
    bundleLayout: hairmeshBundleLayout,
    w2t: createW2t(maxLevel, depth),
    rebake,
    hairmeshVerts: verts,
    hairmeshBundles
  }
}
