import {
  atomicStore,
  Fn,
  hash,
  If,
  instanceIndex,
  normalize,
  Return,
  select,
  smoothstep,
  storage,
  uint,
  vec3,
  vec4
} from 'three/tsl'
import { IndirectStorageBufferAttribute, StorageBufferAttribute } from 'three/webgpu'
import { atomicAddUint, atomicLoadUint } from '../snow/tsl-shims'
import type { MossGrid } from './moss-grid'
import { MAX_VERTICES, type MeshBuffers } from './moss-mesh-buffers'
import type { MossSettings } from './moss-settings'

/** Room for spore stalks; past this the rest are dropped. */
export const MAX_STALKS = 40_000
// How far a stalk may lean away from the moss surface; setae lean every which way.
const LEAN = 0.35

/**
 * Where the spore stalks (sporophytes) stand, chosen on the GPU after each build: one
 * thread per moss vertex, each with a chance to sprout one. Surface Nets puts about one
 * vertex in every grid cell the surface crosses, so the chance is the wanted density times
 * a cell's area. Only mature moss — the middle of a cushion, not its thin edge — fruits.
 *
 * Writes each stalk's base (xyz, w = random height) and direction (xyz, w = random bend),
 * and the instance count into the stalk mesh's draw arguments.
 */
export const createStalkScatter = (
  meshBuffers: MeshBuffers,
  grid: MossGrid,
  settings: MossSettings,
  stalkIndexCount: number
) => {
  const bases = new StorageBufferAttribute(MAX_STALKS, 4)
  const directions = new StorageBufferAttribute(MAX_STALKS, 4)
  const counterBuffer = new StorageBufferAttribute(new Uint32Array(1), 1)
  const drawArguments = new IndirectStorageBufferAttribute(
    new Uint32Array([stalkIndexCount, 0, 0, 0, 0]),
    1
  )

  const vertexCounter = storage(meshBuffers.counters, 'uint', 2).toReadOnly()
  const meshPositions = storage(meshBuffers.positions, 'vec4', MAX_VERTICES).toReadOnly()
  const meshNormals = storage(meshBuffers.normals, 'vec4', MAX_VERTICES).toReadOnly()
  const baseStore = storage(bases, 'vec4', MAX_STALKS)
  const directionStore = storage(directions, 'vec4', MAX_STALKS)
  const counter = storage(counterBuffer, 'uint', 1).toAtomic()
  const drawStore = storage(drawArguments, 'uint', 5)
  const cellSize = grid.uniforms.cellSize

  const resetCounter = Fn(() => {
    atomicStore(counter.element(0), uint(0))
  })().compute(1)

  const scatter = Fn(() => {
    const used = vertexCounter.element(0).toVar()
    const vertexCount = select(used.lessThan(uint(MAX_VERTICES)), used, uint(MAX_VERTICES))
    If(instanceIndex.greaterThanEqual(vertexCount), () => {
      Return()
    })

    const normal = meshNormals.element(instanceIndex).toVar()
    const fruiting = smoothstep(0.5, 1, normal.w)
    const chance = settings.stalkDensity.mul(cellSize.mul(cellSize)).mul(fruiting)
    const random = (stream: number) =>
      hash(instanceIndex.toFloat().mul(7).add(stream).add(settings.seed.mul(1013)))
    If(random(0).greaterThanEqual(chance), () => {
      Return()
    })

    const slot = atomicAddUint(counter.element(0), uint(1))
    If(slot.lessThan(uint(MAX_STALKS)), () => {
      const lean = vec3(random(1), random(2), random(3)).mul(2).sub(1).mul(LEAN)
      const direction = normalize(normal.xyz.add(lean))
      baseStore.element(slot).assign(vec4(meshPositions.element(instanceIndex).xyz, random(4)))
      directionStore.element(slot).assign(vec4(direction, random(5)))
    })
  })().compute(MAX_VERTICES)

  const handCountToDraw = Fn(() => {
    // select, not min: min() is only typed for floats.
    const used = atomicLoadUint(counter.element(0)).toVar()
    const cap = uint(MAX_STALKS)
    drawStore.element(1).assign(select(used.lessThan(cap), used, cap))
  })().compute(1)

  return {
    bases,
    directions,
    drawArguments,
    passes: [resetCounter, scatter, handCountToDraw]
  }
}

export type StalkScatter = ReturnType<typeof createStalkScatter>
