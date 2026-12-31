import {
  atomicStore,
  clamp,
  float,
  floor,
  fract,
  Fn,
  If,
  instanceIndex,
  mix,
  Return,
  select,
  storage,
  uint
} from 'three/tsl'
import type { Node, StorageBufferNode } from 'three/webgpu'
import { FIXED_POINT_SCALE, MAX_CELLS, type MossGrid } from './moss-grid'
import { atomicLoadUint } from '../snow/tsl-shims'

/** Grid cell index of (x, y, z), all int nodes. */
export const cellIndexOf = (x: Node<'int'>, y: Node<'int'>, z: Node<'int'>, grid: MossGrid) => {
  const sizeX = grid.uniforms.size.x.toInt()
  const sizeY = grid.uniforms.size.y.toInt()
  return x.add(y.mul(sizeX)).add(z.mul(sizeX).mul(sizeY))
}

/** The (x, y, z) of a linear cell index. */
export const splitCellIndex = (index: Node<'int'>, grid: MossGrid) => {
  const sizeX = grid.uniforms.size.x.toInt()
  const sizeY = grid.uniforms.size.y.toInt()
  return {
    x: index.mod(sizeX).toVar(),
    y: index.div(sizeX).mod(sizeY).toVar(),
    z: index.div(sizeX.mul(sizeY)).toVar()
  }
}

/**
 * The passes around the splat that don't depend on the model: zeroing the fixed-point sums
 * before a build, and turning them into float densities after it for the mesher (and the
 * model's damp band) to read.
 */
export const createFieldPasses = (grid: MossGrid) => {
  const sums = storage(grid.fieldSums, 'uint', MAX_CELLS).toAtomic()
  const values = storage(grid.fieldValues, 'float', MAX_CELLS)
  const cellCount = grid.uniforms.cellCount.toUint()

  const clear = Fn(() => {
    If(instanceIndex.greaterThanEqual(cellCount), () => {
      Return()
    })
    atomicStore(sums.element(instanceIndex), uint(0))
  })().compute(MAX_CELLS)

  const resolve = Fn(() => {
    If(instanceIndex.greaterThanEqual(cellCount), () => {
      Return()
    })
    const sum = atomicLoadUint(sums.element(instanceIndex))
    values.element(instanceIndex).assign(sum.toFloat().div(FIXED_POINT_SCALE))
  })().compute(MAX_CELLS)

  return { sums, clear, resolve }
}

/** A read-only view of the resolved densities, for shaders that sample the moss body. */
export const readMossField = (grid: MossGrid) =>
  storage(grid.fieldValues, 'float', MAX_CELLS).toReadOnly()

/**
 * The moss's density at a world point, trilinearly from the grid; 0 outside it. Works in
 * any stage: the mesher probes inside the body with it, the model's shading near it.
 */
export const mossDensityAt = (
  position: Node<'vec3'>,
  grid: MossGrid,
  values: StorageBufferNode<'float'>
) => {
  const { origin, cellSize, size } = grid.uniforms
  const local = position.sub(origin).div(cellSize)
  const base = floor(local)
  const t = fract(local)
  const inside = base.x
    .greaterThanEqual(0)
    .and(base.y.greaterThanEqual(0))
    .and(base.z.greaterThanEqual(0))
    .and(base.x.lessThan(size.x.sub(1)))
    .and(base.y.lessThan(size.y.sub(1)))
    .and(base.z.lessThan(size.z.sub(1)))

  // Clamped so the reads stay in the grid even where `inside` throws them away.
  const x = clamp(base.x, 0, size.x.sub(2)).toInt()
  const y = clamp(base.y, 0, size.y.sub(2)).toInt()
  const z = clamp(base.z, 0, size.z.sub(2)).toInt()
  const at = (dx: number, dy: number, dz: number) =>
    values.element(cellIndexOf(x.add(dx), y.add(dy), z.add(dz), grid))

  const alongX = (dy: number, dz: number) => mix(at(0, dy, dz), at(1, dy, dz), t.x)
  const alongY = (dz: number) => mix(alongX(0, dz), alongX(1, dz), t.y)
  return select(inside, mix(alongY(0), alongY(1), t.z), float(0))
}
