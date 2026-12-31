import { BufferGeometry } from 'three'
import { IndirectStorageBufferAttribute, StorageBufferAttribute } from 'three/webgpu'
import { MAX_CELLS } from './moss-grid'

// Room for the moss mesh. Typical moss uses a few percent of it.
export const MAX_VERTICES = 750_000
export const MAX_INDICES = 4_500_000

/** A geometry that draws straight from the compute-written buffers; the GPU sets its size. */
const createIndirectGeometry = (
  positions: StorageBufferAttribute,
  normals: StorageBufferAttribute,
  indices: StorageBufferAttribute,
  drawArguments: IndirectStorageBufferAttribute
) => {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', positions)
  geometry.setAttribute('normal', normals)
  geometry.setIndex(indices)
  geometry.setIndirect(drawArguments)
  return geometry
}

/**
 * The buffers the mesher writes, and two geometries over them: the cushion body, drawn
 * once, and the fuzz shells — the same triangles drawn once per shell, as instances, so the
 * shell count lives in the draw arguments the GPU fills in.
 *
 * Normals carry a fourth value: how mature (thick) the moss is around that vertex.
 */
export const createMeshBuffers = () => {
  const positions = new StorageBufferAttribute(MAX_VERTICES, 4)
  const normals = new StorageBufferAttribute(MAX_VERTICES, 4)
  const indices = new StorageBufferAttribute(new Uint32Array(MAX_INDICES), 1)
  const cellVertices = new StorageBufferAttribute(new Int32Array(MAX_CELLS), 1)
  // [0] vertices used, [1] indices used.
  const counters = new StorageBufferAttribute(new Uint32Array(2), 1)
  // drawIndexedIndirect arguments: index count, instance count, first index, base vertex,
  // first instance.
  const bodyDraw = new IndirectStorageBufferAttribute(new Uint32Array([0, 1, 0, 0, 0]), 1)
  const shellDraw = new IndirectStorageBufferAttribute(new Uint32Array([0, 1, 0, 0, 0]), 1)

  return {
    positions,
    normals,
    indices,
    cellVertices,
    counters,
    bodyDraw,
    shellDraw,
    bodyGeometry: createIndirectGeometry(positions, normals, indices, bodyDraw),
    shellGeometry: createIndirectGeometry(positions, normals, indices, shellDraw)
  }
}

export type MeshBuffers = ReturnType<typeof createMeshBuffers>
