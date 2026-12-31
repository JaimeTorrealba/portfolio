import {
  abs,
  atomicStore,
  clamp,
  float,
  Fn,
  If,
  instanceIndex,
  int,
  normalize,
  Return,
  select,
  smoothstep,
  storage,
  uint,
  vec3,
  vec4
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import { atomicAddUint, atomicLoadUint, createIntStorage } from '../snow/TslShims'
import { cellIndexOf, mossDensityAt, readMossField, splitCellIndex } from './MossField'
import { MAX_CELLS, type MossGrid } from './MossGrid'
import { createMeshBuffers, MAX_INDICES, MAX_VERTICES } from './MossMeshBuffers'
import { createQuadStitching } from './MossQuads'
import type { MossSettings } from './MossSettings'

// How deep under the surface the maturity probe looks, in blob radii (half the thickness).
const PROBE_PER_RADIUS = 0.31
// Density at the probe, in thresholds: thin edge moss reads ~1, a full cushion ~5.
const YOUNG_DENSITY = 1.2
const MATURE_DENSITY = 3.5

// The 8 corners of a cell (bit 0 = x, bit 1 = y, bit 2 = z), and its 12 edges.
const CORNERS: [number, number, number][] = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]
]
const EDGES: [number, number][] = [
  [0, 1], [2, 3], [4, 5], [6, 7],
  [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7]
]

const cornerOffset = (corner: number) => {
  const [cx, cy, cz] = CORNERS[corner]!
  return vec3(cx, cy, cz)
}

/** Where the surface crosses the cell: the average of its edge crossings, in cell units. */
const averageCrossing = (corner: Node<'float'>[], inside: Node<'float'>[]) => {
  let crossingSum: Node<'vec3'> = vec3(0)
  let crossings: Node<'float'> = float(0)
  for (const [from, to] of EDGES) {
    const crosses = abs(inside[from]!.sub(inside[to]!))
    const difference = corner[from]!.sub(corner[to]!)
    const safeDifference = select(abs(difference).greaterThan(1e-9), difference, float(1))
    const t = clamp(corner[from]!.div(safeDifference), 0, 1)
    const start = cornerOffset(from)
    const crossing = start.add(cornerOffset(to).sub(start).mul(t))
    crossingSum = crossingSum.add(crossing.mul(crosses))
    crossings = crossings.add(crosses)
  }
  return crossingSum.div(crossings)
}

/** Density rises into the moss, so the outward normal is down its gradient. */
const outwardNormal = (corner: Node<'float'>[]) => {
  const sumOf = (indicesOf: number[]) =>
    indicesOf.reduce<Node<'float'>>((sum, i) => sum.add(corner[i]!), float(0))
  const gradient = vec3(
    sumOf([1, 3, 5, 7]).sub(sumOf([0, 2, 4, 6])),
    sumOf([2, 3, 6, 7]).sub(sumOf([0, 1, 4, 5])),
    sumOf([4, 5, 6, 7]).sub(sumOf([0, 1, 2, 3]))
  )
  return normalize(gradient.negate())
}

/**
 * Surface Nets on the GPU, as in the snow demo: a vertex in every cell the surface passes
 * through, then a quad across every grid edge that crosses it (MossQuads.ts). Each vertex
 * also probes the field below itself to learn how mature the moss is there — thin edge
 * moss grows short, sparse fuzz and no spore stalks.
 */
export const createMossMesher = (grid: MossGrid, settings: MossSettings) => {
  const buffers = createMeshBuffers()
  const values = readMossField(grid)
  const positions = storage(buffers.positions, 'vec4')
  const normals = storage(buffers.normals, 'vec4')
  const cellVertices = createIntStorage(buffers.cellVertices, MAX_CELLS)
  const counters = storage(buffers.counters, 'uint').toAtomic()
  const bodyDraw = storage(buffers.bodyDraw, 'uint')
  const shellDraw = storage(buffers.shellDraw, 'uint')
  const { origin, cellSize, size, cellCount, threshold, radius } = grid.uniforms

  const valueAt = (x: Node<'int'>, y: Node<'int'>, z: Node<'int'>) =>
    values.element(cellIndexOf(x, y, z, grid)).sub(threshold)

  const resetCounters = Fn(() => {
    atomicStore(counters.element(0), uint(0))
    atomicStore(counters.element(1), uint(0))
  })().compute(1)

  const placeVertices = Fn(() => {
    If(instanceIndex.greaterThanEqual(cellCount.toUint()), () => {
      Return()
    })
    const index = instanceIndex.toInt().toVar()
    cellVertices.element(index).assign(int(-1))

    const { x, y, z } = splitCellIndex(index, grid)
    const onFarSide = x
      .greaterThanEqual(size.x.toInt().sub(1))
      .or(y.greaterThanEqual(size.y.toInt().sub(1)))
      .or(z.greaterThanEqual(size.z.toInt().sub(1)))
    If(onFarSide, () => {
      Return()
    })

    const corner = CORNERS.map(([cx, cy, cz]) => valueAt(x.add(cx), y.add(cy), z.add(cz)).toVar())
    const inside = corner.map((value) => select(value.greaterThan(0), float(1), float(0)))
    const insideCount = inside.reduce((sum, flag) => sum.add(flag), float(0))
    If(insideCount.equal(0).or(insideCount.equal(8)), () => {
      Return()
    })

    const slot = atomicAddUint(counters.element(0), uint(1))
    If(slot.lessThan(uint(MAX_VERTICES)), () => {
      const local = averageCrossing(corner, inside)
      const vertex = origin.add(vec3(x, y, z).add(local).mul(cellSize)).toVar()
      const outward = outwardNormal(corner).toVar()
      const probe = vertex.sub(outward.mul(radius.mul(PROBE_PER_RADIUS)))
      const probeDensity = mossDensityAt(probe, grid, values).div(threshold)
      const maturity = smoothstep(YOUNG_DENSITY, MATURE_DENSITY, probeDensity)
      positions.element(slot).assign(vec4(vertex, 1))
      normals.element(slot).assign(vec4(outward, maturity))
      cellVertices.element(index).assign(slot.toInt())
    })
  })().compute(MAX_CELLS)

  const stitchQuads = createQuadStitching(grid, buffers, values)

  // The body draws its triangles once; the fuzz draws them once per shell.
  const handCountsToDraw = Fn(() => {
    // select, not min: min() is only typed for floats. The cap is the same.
    const indicesUsed = atomicLoadUint(counters.element(1)).toVar()
    const cap = uint(MAX_INDICES)
    const indexCount = select(indicesUsed.lessThan(cap), indicesUsed, cap).toVar()
    bodyDraw.element(0).assign(indexCount)
    bodyDraw.element(1).assign(uint(1))
    shellDraw.element(0).assign(indexCount)
    shellDraw.element(1).assign(settings.fuzzLayers.toUint())
  })().compute(1)

  const passes = [resetCounters, placeVertices, stitchQuads, handCountsToDraw]

  return { buffers, passes }
}

export type MossMesher = ReturnType<typeof createMossMesher>
