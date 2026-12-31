// Small numeric helpers shared by the Hair Mesh bake and geometry builders.
import { DataUtils } from 'three'
import type { Vec3 } from './HairMeshTypes'

export const toHalf = (values: ArrayLike<number>) => {
  const out = new Uint16Array(values.length)
  for (let i = 0; i < values.length; ++i) out[i] = DataUtils.toHalfFloat(values[i]!)
  return out
}

// Three.js has no RGBFormat, so RGB float data is padded to RGBA.
export const padRGBtoRGBA = (data: number[], texelCount: number, alpha = 1) => {
  const out = new Array<number>(texelCount * 4)
  for (let i = 0; i < texelCount; ++i) {
    out[4 * i] = data[3 * i]!
    out[4 * i + 1] = data[3 * i + 1]!
    out[4 * i + 2] = data[3 * i + 2]!
    out[4 * i + 3] = alpha
  }
  return out
}

// Converts a triangle-strip index list into a triangle-list index list,
// skipping degenerate (stitching) triangles and preserving orientation.
export const stripToTriangles = (stripIndices: ArrayLike<number>) => {
  const tris: number[] = []
  for (let i = 0; i + 2 < stripIndices.length; ++i) {
    const a = stripIndices[i]!
    const b = stripIndices[i + 1]!
    const c = stripIndices[i + 2]!
    if (a === b || b === c || a === c) continue
    if (i % 2 === 0) tris.push(a, b, c)
    else tris.push(b, a, c)
  }
  return tris
}

export const pointDistance = (p0: Vec3, p1: Vec3) => {
  const dx = p1[0] - p0[0]
  const dy = p1[1] - p0[1]
  const dz = p1[2] - p0[2]
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

// Guards zero-length input (possible with degenerate UVs on generated meshes), which
// would otherwise spread NaNs through the whole texture.
export const normalizeInPlace = (v: Vec3, fallback: Vec3 = [1, 0, 0]) => {
  const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
  if (len < 1e-12) {
    v[0] = fallback[0]
    v[1] = fallback[1]
    v[2] = fallback[2]
    return
  }
  v[0] /= len
  v[1] /= len
  v[2] /= len
}

export interface PointBounds {
  min: Vec3
  size: Vec3
  center: Vec3
}

// Bounding box of `count` points read through getPoint.
export const boundsOf = (getPoint: (index: number) => Vec3, count: number): PointBounds => {
  const min: Vec3 = [Infinity, Infinity, Infinity]
  const max: Vec3 = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < count; ++i) {
    const p = getPoint(i)
    for (let j = 0; j < 3; ++j) {
      min[j] = Math.min(min[j]!, p[j]!)
      max[j] = Math.max(max[j]!, p[j]!)
    }
  }
  return {
    min,
    size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    center: [(max[0] + min[0]) / 2, (max[1] + min[1]) / 2, (max[2] + min[2]) / 2]
  }
}
