import { Fn, If, instanceIndex, int, Return, select, storage, uint } from 'three/tsl'
import type { Node, StorageBufferNode } from 'three/webgpu'
import { atomicAddUint, createIntStorage } from '../snow/tsl-shims'
import { splitCellIndex } from './moss-field'
import { MAX_CELLS, type MossGrid } from './moss-grid'
import { MAX_INDICES, type MeshBuffers } from './moss-mesh-buffers'

/**
 * Surface Nets' second pass: a quad across every grid edge that crosses the surface,
 * joining the vertices of the four cells around it. Up to three quads per grid point,
 * reserved with one atomicAdd for all of them — one atomic per quad (three identical calls
 * in a thread) lost most of the z-axis quads in the snow demo.
 */
export const createQuadStitching = (
  grid: MossGrid,
  buffers: MeshBuffers,
  values: StorageBufferNode<'float'>
) => {
  const indices = storage(buffers.indices, 'uint', MAX_INDICES)
  const cellVertices = createIntStorage(buffers.cellVertices, MAX_CELLS)
  const counters = storage(buffers.counters, 'uint', 2).toAtomic()
  const { size, cellCount, threshold } = grid.uniforms
  const strides = [int(1), size.x.toInt(), size.x.toInt().mul(size.y.toInt())]

  // The grid edge leaving this point along `axis` joins the four cells around it. Their
  // order (u, v cyclic after the axis) faces the quad outward when this end is inside.
  const quadAcross = (index: Node<'int'>, axis: number, lowInside: Node<'bool'>) => {
    const u = strides[(axis + 1) % 3]
    const v = strides[(axis + 2) % 3]
    const a = cellVertices.element(index).toVar()
    const b = cellVertices.element(index.sub(u)).toVar()
    const c = cellVertices.element(index.sub(u).sub(v)).toVar()
    const d = cellVertices.element(index.sub(v)).toVar()
    const highInside = values.element(index.add(strides[axis])).greaterThan(threshold)
    const isNeeded = lowInside
      .xor(highInside)
      .and(a.greaterThanEqual(0))
      .and(b.greaterThanEqual(0))
      .and(c.greaterThanEqual(0))
      .and(d.greaterThanEqual(0))
      .toVar()
    const corners = [
      a,
      select(lowInside, b, c),
      select(lowInside, c, b),
      a,
      select(lowInside, c, d),
      select(lowInside, d, c)
    ]
    return { isNeeded, corners }
  }

  return Fn(() => {
    If(instanceIndex.greaterThanEqual(cellCount.toUint()), () => {
      Return()
    })
    const index = instanceIndex.toInt().toVar()
    const { x, y, z } = splitCellIndex(index, grid)
    const outOfRange = x
      .lessThan(1)
      .or(y.lessThan(1))
      .or(z.lessThan(1))
      .or(x.greaterThanEqual(size.x.toInt().sub(1)))
      .or(y.greaterThanEqual(size.y.toInt().sub(1)))
      .or(z.greaterThanEqual(size.z.toInt().sub(1)))
    If(outOfRange, () => {
      Return()
    })

    const lowInside = values.element(index).greaterThan(threshold).toVar()
    const quads = [0, 1, 2].map((axis) => quadAcross(index, axis, lowInside))
    const quadCount = quads.reduce<Node<'uint'>>(
      (sum, quad) => sum.add(select(quad.isNeeded, uint(1), uint(0))),
      uint(0)
    )
    const indexCount = quadCount.mul(uint(6)).toVar()
    If(indexCount.equal(uint(0)), () => {
      Return()
    })

    const first = atomicAddUint(counters.element(1), indexCount)
    If(first.add(indexCount).greaterThan(uint(MAX_INDICES)), () => {
      Return()
    })

    const next = first.toVar()
    for (const quad of quads) {
      If(quad.isNeeded, () => {
        quad.corners.forEach((vertex, offset) =>
          indices.element(next.add(uint(offset))).assign(vertex.toUint())
        )
        next.addAssign(uint(6))
      })
    }
  })().compute(MAX_CELLS)
}
