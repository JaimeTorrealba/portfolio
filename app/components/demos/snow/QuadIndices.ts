import { If, select, uint } from 'three/tsl'
import type { Node, StorageBufferNode } from 'three/webgpu'

/** A Surface Nets quad: whether this grid edge needs it, and its six corner vertices. */
export interface StitchedQuad {
  isNeeded: Node<'bool'>
  corners: Node<'int'>[]
}

/**
 * Writes a thread's quads into the index range it reserved at `first`, packed in order.
 * Each quad's offset is a plain expression (first + 6 × the needed quads before it), not
 * a variable bumped with addAssign: three r188 declares a toVar() where it is first read,
 * here inside each If, so the variable was reset to `first` in every quad, the quads
 * overwrote each other and the rest of the range stayed 0 (holes in the snow).
 */
export const writeQuadIndices = (
  indices: StorageBufferNode<'uint'>,
  first: Node<'uint'>,
  quads: StitchedQuad[]
) => {
  quads.reduce<Node<'uint'>>((offset, quad) => {
    If(quad.isNeeded, () => {
      quad.corners.forEach((vertex, corner) =>
        indices.element(offset.add(uint(corner))).assign(vertex.toUint())
      )
    })
    return offset.add(select(quad.isNeeded, uint(6), uint(0)))
  }, first)
}
