// Shared shapes of the Hair Mesh data: the guide cage (hairmesh), the head mesh and the
// scene data the renderer reads.
import type * as THREE from 'three'

export type Vec2 = [number, number]
export type Vec3 = [number, number, number]

// A guide-cage vertex: position, w along the strand (0 root .. 1 tip) and the vertex one
// level closer to the root (-1 at the root).
export interface HairmeshVert {
  p: Vec3
  w: number
  prev: number
}

// The guide cage, as hand-authored in data/JulyHairmesh.ts or built by HairMeshBuilder.
export interface HairmeshSource {
  hairmeshVerts: HairmeshVert[]
  hairmeshTexCoords: Vec2[]
  // 3 (triangle) or 4 (quad) tip-vertex ids per bundle
  hairmeshBundles: number[][]
  hairmeshBundleTexCoords: number[][]
  // top-left texel [x, y] of each bundle's 2x2 atlas cell
  hairmeshBundleLayout: Vec2[]
}

// 'strip' is the original data's triangle strip; 'list' is a plain triangle list.
export type HeadIndexMode = 'strip' | 'list'

// The base ("head") mesh the hair grows from, as flat arrays.
export interface HeadArrays {
  headPositions: number[]
  headNormals: number[]
  headTexCoords: number[]
  headIndices: number[]
  headIndexMode: HeadIndexMode
}

export type SceneDataOptions = Partial<HairmeshSource & HeadArrays>

// Atlas rows of guide-vertex ids: layout[y][x].
export type BundleLayoutGrid = number[][]

// Dimensions of the baked hairmesh textures, plus what the bake reads.
export interface HairmeshBakeInput {
  verts: HairmeshVert[]
  texCoords: Vec2[]
  bundles: number[][]
  bundleTexCoords: number[][]
  vertLevels: number[]
  textureLayout: BundleLayoutGrid
  uvLayout: BundleLayoutGrid
  maxLevel: number
  width: number
  height: number
  depth: number
}

export interface BakedHairmeshData {
  tex_hairmesh_data: number[]
  tex_uv_data: number[]
  tex_uw_data: number[]
  tex_v_data: number[]
}

export interface SceneData {
  texHairmesh: THREE.Data3DTexture
  texUV: THREE.DataTexture
  texUW: THREE.Data3DTexture
  texV: THREE.Data3DTexture
  texNoise: THREE.Data3DTexture
  headGeometry: THREE.BufferGeometry
  maxLevel: number
  texWidth: number
  texHeight: number
  texDepth: number
  bundleLayout: Vec2[]
  w2t: (w: number) => Vec3
  rebake: () => void
  // normalized, mutable guide-cage data for the hair-mesh editor
  hairmeshVerts: HairmeshVert[]
  hairmeshBundles: number[][]
}
