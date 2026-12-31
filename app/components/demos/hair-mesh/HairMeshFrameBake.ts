// The textures that give every strand its frame: the scalp uv per atlas texel, and the
// u / v tangent directions (plus w) per texel and level. Ported from the original demo's
// InitRendering(), logic unchanged.
import { normalizeInPlace } from './HairMeshMath'
import type { HairmeshBakeInput, HairmeshVert, Vec2, Vec3 } from './HairMeshTypes'

type TexCoordMatrix = [number, number, number, number]

// A triangle corner: the two neighbouring vertices and the uv -> tangent matrix.
interface VertTriangle {
  v1: number
  v2: number
  m: TexCoordMatrix
}

export const bakeUvData = ({ texCoords, uvLayout, width, height }: HairmeshBakeInput) => {
  const data = new Array<number>(width * height * 2).fill(0)
  for (let y = 0; y < height; ++y) {
    const row = uvLayout[y]!
    for (let x = 0; x < row.length; ++x) {
      const texCoord = texCoords[row[x]!]!
      data[2 * (y * width + x)] = texCoord[0]
      data[2 * (y * width + x) + 1] = texCoord[1]
    }
  }
  return data
}

const buildTMatrix = (tc0: Vec2, tc1: Vec2, tc2: Vec2): TexCoordMatrix => {
  const m0 = tc1[0] - tc0[0]
  const m1 = tc1[1] - tc0[1]
  const m2 = tc2[0] - tc0[0]
  const m3 = tc2[1] - tc0[1]
  return [m3, -m1, -m2, m0]
}

// Corner k of a bundle: the next and the previous corner, in order.
const cornerNeighbours = (cornerCount: number, k: number): [number, number] => [
  (k + 1) % cornerCount,
  (k + cornerCount - 1) % cornerCount
]

// Walks each bundle from the tip ring down to the roots, recording every corner's triangle.
const collectVertTriangles = ({ verts, texCoords, bundles, bundleTexCoords }: HairmeshBakeInput) => {
  const vertTriangles: VertTriangle[][] = new Array(verts.length)
  const addTriangle = (v: number, triangle: VertTriangle) => {
    ;(vertTriangles[v] ??= []).push(triangle)
  }
  bundles.forEach((bundle, i) => {
    const cornerCount = bundle.length === 4 ? 4 : 3
    const tc = bundleTexCoords[i]!.slice(0, cornerCount).map((id) => texCoords[id]!)
    const matrices = tc.map((_, k) => {
      const [next, previous] = cornerNeighbours(cornerCount, k)
      return buildTMatrix(tc[k]!, tc[next]!, tc[previous]!)
    })
    const ring = bundle.slice(0, cornerCount)
    while (ring[0]! >= 0) {
      ring.forEach((v, k) => {
        const [next, previous] = cornerNeighbours(cornerCount, k)
        addTriangle(v, { v1: ring[next]!, v2: ring[previous]!, m: matrices[k]! })
      })
      ring.forEach((v, k) => {
        ring[k] = verts[v]!.prev
      })
    }
  })
  return vertTriangles
}

// The guide vertex behind every texel of every level, -1 where there is none.
const collectUvwIds = ({ verts, vertLevels, textureLayout, maxLevel, width, height }: HairmeshBakeInput) => {
  const ids = new Array<number>(width * height * (maxLevel + 1)).fill(-1)
  for (let y = 0; y < height; ++y) {
    const row = textureLayout[y]!
    for (let x = 0; x < row.length; ++x) {
      let v = row[x]!
      for (let lev = vertLevels[v]!; lev >= 0; --lev) {
        ids[(lev * height + y) * width + x] = v
        v = verts[v]!.prev
      }
    }
  }
  return ids
}

const tangentsAt = (verts: HairmeshVert[], vid: number, triangles: VertTriangle[]) => {
  const u: Vec3 = [0, 0, 0]
  const v: Vec3 = [0, 0, 0]
  const p0 = verts[vid]!.p
  for (const { v1, v2, m } of triangles) {
    const p1 = verts[v1]!.p
    const p2 = verts[v2]!.p
    for (let k = 0; k < 3; ++k) {
      const p10 = p1[k]! - p0[k]!
      const p20 = p2[k]! - p0[k]!
      u[k] = u[k]! + (p10 * m[0] + p20 * m[1])
      v[k] = v[k]! + (p10 * m[2] + p20 * m[3])
    }
  }
  normalizeInPlace(u)
  normalizeInPlace(v)
  return { u, v }
}

// u + w (RGBA) and v (RGB) per texel and level.
export const bakeTangentData = (input: HairmeshBakeInput) => {
  const { verts, maxLevel, width, height } = input
  const vertTriangles = collectVertTriangles(input)
  const uvwIds = collectUvwIds(input)
  const texelCount = width * height * (maxLevel + 1)
  const uwData = new Array<number>(texelCount * 4).fill(0)
  const vData = new Array<number>(texelCount * 3).fill(0)
  uvwIds.forEach((vid, i) => {
    if (vid < 0) return
    const { u, v } = tangentsAt(verts, vid, vertTriangles[vid]!)
    uwData.splice(4 * i, 4, u[0], u[1], u[2], verts[vid]!.w)
    vData.splice(3 * i, 3, v[0], v[1], v[2])
  })
  return { uwData, vData }
}
