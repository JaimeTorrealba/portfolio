// Builds hairmesh source data (the arrays hand-authored in JulyHairmesh.ts)
// from an arbitrary THREE.BufferGeometry, so buildSceneData() can grow hair
// off any triangle mesh.
//
// Every mesh face becomes one triangle bundle whose guide cage has two rings:
// a root ring on the surface (w=0) and a tip ring extruded along the smoothed
// vertex normal (w=1), i.e. maxLevel=1. Strand positions come entirely from
// sampling the baked hairmesh texture between those rings, so without the
// extruded ring the hair would have zero length.
//
// Atlas cells are packed on a simple row-major grid: bundles never need to be
// texel-adjacent, since continuity across a shared mesh edge comes from both
// bundles referencing the same welded vertex id, baked independently into
// each 2x2 cell.
import * as THREE from 'three'
import { boundsOf, normalizeInPlace, type PointBounds } from './HairMeshMath'
import type { HairmeshSource, HairmeshVert, HeadArrays, Vec2, Vec3 } from './HairMeshTypes'

export { loadLeePerrySmithHeadArrays } from './LeePerrySmithHead'

interface HairMeshBuildOptions {
  hairLength?: number // fraction of the largest bounding-box dimension
  weldEpsilon?: number // fraction of the largest bounding-box dimension
}

const positionAt = (positions: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number): Vec3 => [
  positions.getX(i),
  positions.getY(i),
  positions.getZ(i)
]

// Welds positions so faces sharing an edge share guide-vertex ids (index buffers from
// loaders often duplicate vertices along UV seams).
const weldPositions = (positions: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, eps: number) => {
  const weldMap = new Map<string, number>() // quantized position -> welded id
  const attrToWeld = new Array<number>(positions.count) // attribute index -> welded id
  const weldedPos: Vec3[] = []
  for (let i = 0; i < positions.count; ++i) {
    const p = positionAt(positions, i)
    const key = Math.round(p[0] / eps) + ',' + Math.round(p[1] / eps) + ',' + Math.round(p[2] / eps)
    let id = weldMap.get(key)
    if (id === undefined) {
      id = weldedPos.length
      weldMap.set(key, id)
      weldedPos.push(p)
    }
    attrToWeld[i] = id
  }
  return { attrToWeld, weldedPos }
}

// Faces (skipping ones degenerate after welding) and area-weighted smoothed normals.
const collectFaces = (index: ArrayLike<number>, attrToWeld: number[], weldedPos: Vec3[]) => {
  const faces: Vec3[] = []
  const normals = weldedPos.map((): Vec3 => [0, 0, 0])
  for (let i = 0; i + 2 < index.length; i += 3) {
    const face: Vec3 = [index[i]!, index[i + 1]!, index[i + 2]!]
    const [a, b, c] = face.map((attr) => attrToWeld[attr]!) as Vec3
    if (a === b || b === c || a === c) continue
    const [pa, pb, pc] = [weldedPos[a]!, weldedPos[b]!, weldedPos[c]!]
    const ab: Vec3 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]]
    const ac: Vec3 = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]]
    const n: Vec3 = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]]
    for (const v of [a, b, c]) {
      const normal = normals[v]!
      normal[0] += n[0]
      normal[1] += n[1]
      normal[2] += n[2]
    }
    faces.push(face) // keep attribute ids for UV lookup
  }
  normals.forEach((normal) => normalizeInPlace(normal, [0, 1, 0]))
  return { faces, normals }
}

// The geometry's own UVs, deduplicated: attribute index -> texcoord id.
const collectUvTexCoords = (uvAttr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const uvMap = new Map<string, number>()
  const texCoords: Vec2[] = []
  const attrToTexCoord = new Array<number>(uvAttr.count)
  for (let i = 0; i < uvAttr.count; ++i) {
    const u = uvAttr.getX(i)
    const v = uvAttr.getY(i)
    const key = Math.round(u * 1e6) + ',' + Math.round(v * 1e6)
    let id = uvMap.get(key)
    if (id === undefined) {
      id = texCoords.length
      uvMap.set(key, id)
      texCoords.push([u, v])
    }
    attrToTexCoord[i] = id
  }
  return { texCoords, attrToTexCoord }
}

// A planar projection onto the two axes with the largest extent; one texcoord per welded vertex.
const projectTexCoords = (weldedPos: Vec3[], { min, size }: PointBounds, attrToWeld: number[]) => {
  const [ax, ay] = [0, 1, 2].sort((i, j) => size[j]! - size[i]!).slice(0, 2).sort() as Vec2
  const sx = Math.max(size[ax]!, 1e-9)
  const sy = Math.max(size[ay]!, 1e-9)
  const texCoords = weldedPos.map((p): Vec2 => [(p[ax]! - min[ax]!) / sx, (p[ay]! - min[ay]!) / sy])
  return { texCoords, attrToTexCoord: attrToWeld }
}

export const buildHairMeshFromGeometry = (
  geometry: THREE.BufferGeometry,
  { hairLength = 0.25, weldEpsilon = 1e-4 }: HairMeshBuildOptions = {}
): HairmeshSource => {
  const posAttr = geometry.getAttribute('position')
  const uvAttr = geometry.getAttribute('uv') as typeof posAttr | undefined
  const index = geometry.index ? geometry.index.array : Array.from({ length: posAttr.count }, (_, i) => i)

  // bounding box (for weld epsilon, hair length and projection UVs)
  const bounds = boundsOf((i) => positionAt(posAttr, i), posAttr.count)
  const maxDim = Math.max(...bounds.size) || 1

  const { attrToWeld, weldedPos } = weldPositions(posAttr, weldEpsilon * maxDim)
  const { faces, normals } = collectFaces(index, attrToWeld, weldedPos)
  const { texCoords, attrToTexCoord } = uvAttr
    ? collectUvTexCoords(uvAttr)
    : projectTexCoords(weldedPos, bounds, attrToWeld)

  // guide vertices: roots on the surface (w=0), tips extruded along the
  // normal (w=1, prev -> root), forming one subdivision level
  const len = hairLength * maxDim
  const numRoots = weldedPos.length
  const roots = weldedPos.map((p): HairmeshVert => ({ p: [...p] as Vec3, w: 0, prev: -1 }))
  const tips = weldedPos.map((p, i): HairmeshVert => {
    const n = normals[i]!
    return { p: [p[0] + n[0] * len, p[1] + n[1] * len, p[2] + n[2] * len], w: 1, prev: i }
  })
  const tip = (attr: number) => numRoots + attrToWeld[attr]!

  // bundles (one triangle per face, referencing tip vertices) and a
  // row-major atlas grid of isolated 2x2-texel cells
  const hairmeshBundles = faces.map((face) => face.map(tip))
  const hairmeshBundleTexCoords = faces.map((face) => face.map((attr) => attrToTexCoord[attr]!))
  const cols = Math.max(1, Math.ceil(Math.sqrt(hairmeshBundles.length)))
  const hairmeshBundleLayout = hairmeshBundles.map((_, i): Vec2 => [(i % cols) * 2, Math.floor(i / cols) * 2])

  return {
    hairmeshVerts: [...roots, ...tips],
    hairmeshTexCoords: texCoords,
    hairmeshBundles,
    hairmeshBundleTexCoords,
    hairmeshBundleLayout
  }
}

// Geometry presets for the demo UI; 'head' is handled by the caller
// (it means "use the original hand-authored data").
export const createPresetGeometry = (name: string) => {
  switch (name) {
    case 'plane':
      return new THREE.PlaneGeometry(1.6, 1.6, 4, 4).rotateX(-Math.PI / 2)
    case 'sphere':
      return new THREE.SphereGeometry(0.8, 8, 6)
    case 'box':
      return new THREE.BoxGeometry(1.1, 1.1, 1.1, 2, 2, 2)
    default:
      return null
  }
}

// Pulls the plain arrays buildSceneData() needs to display the base geometry
// itself (the "head" slot: position/nrm/uvs attributes + triangle-list index).
export const extractHeadArrays = (geometry: THREE.BufferGeometry): HeadArrays => {
  const pos = geometry.getAttribute('position')
  const nrm = geometry.getAttribute('normal') as typeof pos | undefined
  const uv = geometry.getAttribute('uv') as typeof pos | undefined
  const count = pos.count
  return {
    headPositions: Array.from(pos.array.slice(0, count * 3)),
    headNormals: nrm ? Array.from(nrm.array.slice(0, count * 3)) : new Array<number>(count * 3).fill(0),
    headTexCoords: uv ? Array.from(uv.array.slice(0, count * 2)) : new Array<number>(count * 2).fill(0),
    headIndices: geometry.index ? Array.from(geometry.index.array) : Array.from({ length: count }, (_, i) => i),
    headIndexMode: 'list'
  }
}
