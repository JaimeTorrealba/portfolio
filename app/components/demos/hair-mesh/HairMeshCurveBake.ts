// The hairmesh 3D texture: for every atlas texel and level, the curve control point as a
// weighted mix of up to three guide vertices (ids + weights), then resolved to positions.
// Ported from the original demo's InitRendering(), logic unchanged.
import { pointDistance } from './HairMeshMath'
import type { HairmeshBakeInput, HairmeshVert, Vec3 } from './HairMeshTypes'

// Three vertex ids and three weights per texel.
interface CurveTexels {
  ids: number[]
  weights: number[]
}

interface SegmentStencil {
  s1i0: number
  s2i0: number
  s1: Vec3
  s2: Vec3
}

// The control points around segment v1 -> v2 (v0 is the vertex before v1 on the strand).
const buildSegmentStencil = (verts: HairmeshVert[], v0: number, v1: number, lev: number): SegmentStencil => {
  const p1 = verts[v1]!.p
  const v2 = verts[v1]!.prev
  const p2 = verts[v2]!.p
  const l2 = pointDistance(p1, p2)
  const stencil: SegmentStencil = { s1i0: v0, s2i0: v0, s1: [1, 0, 0], s2: [1, 0, 0] }
  const thirdBack = () => {
    const v3 = verts[v2]!.prev
    const l3 = pointDistance(verts[v3]!.p, p2)
    return { v3, l3, L: l3 + Math.sqrt(l3 * l2) }
  }
  if (v0 !== v1) {
    const l1 = pointDistance(verts[v0]!.p, p1)
    const L = l1 + Math.sqrt(l1 * l2)
    stencil.s1 = [-l2 / L, (l2 - l1) / L + 2, l1 / L - 1]
    if (lev > 1) {
      const back = thirdBack()
      stencil.s2i0 = back.v3
      stencil.s2 = [-l2 / back.L, (l2 - back.l3) / back.L + 2, back.l3 / back.L - 1]
    } else {
      stencil.s2 = [-stencil.s1[0], stencil.s1[1], stencil.s1[2]]
    }
  } else if (lev > 1) {
    const back = thirdBack()
    stencil.s1i0 = back.v3
    stencil.s2i0 = back.v3
    stencil.s1 = [l2 / back.L, (l2 - back.l3) / back.L + 2, back.l3 / back.L - 1]
    stencil.s2 = [-stencil.s1[0], stencil.s1[1], stencil.s1[2]]
  } else {
    stencil.s1i0 = v1
    stencil.s2i0 = v2
  }
  return stencil
}

const writeTexel = (texels: CurveTexels, texel: number, ids: Vec3, weights: Vec3) => {
  for (let k = 0; k < 3; ++k) {
    texels.ids[3 * texel + k] = ids[k]!
    texels.weights[3 * texel + k] = weights[k]!
  }
}

const bakeCurveTexels = (input: HairmeshBakeInput): CurveTexels => {
  const { verts, vertLevels, textureLayout, width, height, depth } = input
  const size = width * height * depth * 3
  const texels: CurveTexels = { ids: new Array<number>(size).fill(0), weights: new Array<number>(size).fill(0) }
  const dz = width * height
  for (let y = 0; y < height; ++y) {
    const row = textureLayout[y]!
    for (let x = 0; x < row.length; ++x) {
      let v1 = row[x]!
      let v0 = v1
      for (let lev = vertLevels[v1]!; lev > 0; --lev) {
        const v2 = verts[v1]!.prev
        const { s1i0, s2i0, s1, s2 } = buildSegmentStencil(verts, v0, v1, lev)
        const i = (3 * lev * height + y) * width + x
        writeTexel(texels, i, [v1, 0, 0], [1, 0, 0])
        writeTexel(texels, i - dz, [s1i0, v1, v2], s1)
        writeTexel(texels, i - 2 * dz, [s2i0, v2, v1], s2)
        v0 = v1
        v1 = v2
      }
      writeTexel(texels, y * width + x, [v1, 0, 0], [1, 0, 0])
    }
  }
  return texels
}

// Reflection of p0 through the line v1 -> v2, for a control point with negative weight.
const reflectedPoint = (verts: HairmeshVert[], v0: number, v1: number, v2: number): Vec3 => {
  const [p0, p1, p2] = [verts[v0]!.p, verts[v1]!.p, verts[v2]!.p]
  const d: Vec3 = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]]
  const r: Vec3 = [p0[0] - p2[0], p0[1] - p2[1], p0[2] - p2[2]]
  const s = 1 + (2 * (d[0] * r[0] + d[1] * r[1] + d[2] * r[2])) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])
  return [p0[0] - s * d[0], p0[1] - s * d[1], p0[2] - s * d[2]]
}

const resolveControlPoint = (verts: HairmeshVert[], ids: Vec3, weights: Vec3): Vec3 => {
  const [v0, v1, v2] = ids
  const [w0, w1, w2] = weights
  const p0 = verts[v0]!.p
  if (w2 === 0) return [p0[0], p0[1], p0[2]]
  const base = w0 < 0 ? p0.map((value) => w0 * value) : reflectedPoint(verts, v0, v1, v2).map((value) => -w0 * value)
  const p1 = verts[v1]!.p
  const p2 = verts[v2]!.p
  return [
    base[0]! + (w1 * p1[0] + w2 * p2[0]),
    base[1]! + (w1 * p1[1] + w2 * p2[1]),
    base[2]! + (w1 * p1[2] + w2 * p2[2])
  ]
}

// xyz per texel of the hairmesh 3D texture.
export const bakeHairmeshPositions = (input: HairmeshBakeInput) => {
  const { ids, weights } = bakeCurveTexels(input)
  const data = new Array<number>(ids.length)
  for (let i = 0; i < ids.length; i += 3) {
    const point = resolveControlPoint(
      input.verts,
      [ids[i]!, ids[i + 1]!, ids[i + 2]!],
      [weights[i]!, weights[i + 1]!, weights[i + 2]!]
    )
    data[i] = point[0]
    data[i + 1] = point[1]
    data[i + 2] = point[2]
  }
  return data
}
