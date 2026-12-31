import { Vector3, type Box3 } from 'three'
import { uniform } from 'three/tsl'
import { StorageBufferAttribute } from 'three/webgpu'
import type { MossSettings } from './moss-settings'

/** The density grid's capacity. A bigger model gets coarser cells rather than more of them. */
export const MAX_CELLS = 4_000_000
// Grid cells per unit of moss thickness: enough to round a cushion smoothly.
const CELLS_PER_THICKNESS = 5
// Blob radius per unit of thickness: with the threshold below, the summed field's
// iso-surface then sits at `thickness` above a flat, fully covered face.
export const RADIUS_PER_THICKNESS = 1.6
// Blob spacing as a fraction of radius: dense enough that neighbours melt into one body.
const SPACING_PER_RADIUS = 0.4
// Densities are summed as fixed-point integers, since WebGPU only has integer atomics.
export const FIXED_POINT_SCALE = 65536

/**
 * The iso-level that puts the moss's top `thickness` above a flat, fully covered face.
 *
 * Each blob adds (1 − r²/R²)³ inside its radius R (Wyvill's soft-object kernel). Blobs
 * spread over a plane at `density` per square metre sum, at height h, to
 * density · πR²/4 · (1 − h²/R²)⁴ — so that value at h = thickness is the threshold.
 */
const mossThreshold = (thickness: number, density: number) => {
  const radius = thickness * RADIUS_PER_THICKNESS
  const falloff = 1 - (thickness / radius) ** 2
  return ((density * Math.PI * radius * radius) / 4) * falloff ** 4
}

const blobsPerSquareMetre = (thickness: number) => {
  const spacing = thickness * RADIUS_PER_THICKNESS * SPACING_PER_RADIUS
  return 1 / (spacing * spacing)
}

/** Furthest a blob can reach past the face it sits on, for every setting at once. */
const largestReach = (settings: MossSettings) => {
  const radius = settings.thickness.value * RADIUS_PER_THICKNESS
  return radius * (1 + settings.lumpiness.value) * (1 + settings.cushionStrength.value)
}

// +2 so the outermost layer of cells is empty and the surface always closes.
const cellsAlong = (extent: Vector3, cell: number) =>
  new Vector3(
    Math.ceil(extent.x / cell) + 2,
    Math.ceil(extent.y / cell) + 2,
    Math.ceil(extent.z / cell) + 2
  )

/** The finest cell size, no finer than `finest`, whose grid still fits in MAX_CELLS. */
const fitCells = (extent: Vector3, finest: number) => {
  let cell = Math.max(finest, Math.cbrt((extent.x * extent.y * extent.z) / MAX_CELLS))
  let size = cellsAlong(extent, cell)
  while (size.x * size.y * size.z > MAX_CELLS) {
    cell *= 1.05
    size = cellsAlong(extent, cell)
  }
  return { cell, size }
}

/**
 * The density grid the blobs are summed into: its storage, and the uniforms describing how
 * it is laid over the model for the current settings (`layOut`, run before every build).
 */
export const createMossGrid = () => {
  const uniforms = {
    origin: uniform(new Vector3()),
    cellSize: uniform(1),
    // Cells along x, y, z (whole numbers, kept as floats for the uniform).
    size: uniform(new Vector3(1, 1, 1)),
    cellCount: uniform(0),
    threshold: uniform(1),
    // Share of the surface samples that become blobs, and the blobs' nominal radius.
    activeShare: uniform(0),
    radius: uniform(0.05)
  }

  const fieldSums = new StorageBufferAttribute(new Uint32Array(MAX_CELLS), 1)
  const fieldValues = new StorageBufferAttribute(new Float32Array(MAX_CELLS), 1)

  const layOut = (modelBox: Box3, settings: MossSettings, sampleDensity: number) => {
    const thickness = settings.thickness.value
    const used = Math.min(blobsPerSquareMetre(thickness), sampleDensity)
    const reach = largestReach(settings)

    const min = modelBox.min.clone().subScalar(reach)
    const extent = modelBox.max.clone().addScalar(reach).sub(min)
    const { cell, size } = fitCells(extent, thickness / CELLS_PER_THICKNESS)

    uniforms.origin.value.copy(min).subScalar(cell)
    uniforms.cellSize.value = cell
    uniforms.size.value.copy(size)
    uniforms.cellCount.value = size.x * size.y * size.z
    uniforms.threshold.value = mossThreshold(thickness, used)
    uniforms.activeShare.value = used / Math.max(sampleDensity, 1e-9)
    uniforms.radius.value = thickness * RADIUS_PER_THICKNESS
  }

  return { uniforms, fieldSums, fieldValues, layOut }
}

export type MossGrid = ReturnType<typeof createMossGrid>
