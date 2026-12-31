import {
  atomicAdd,
  ceil,
  clamp,
  dot,
  float,
  floor,
  Fn,
  hash,
  If,
  instanceIndex,
  int,
  max,
  mx_noise_float,
  Return,
  smoothstep,
  storage,
  uint,
  vec3
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import type { SurfaceSamples } from '../snow/surface-samples'
import { loopInclusive } from '../snow/tsl-shims'
import { cellIndexOf, type createFieldPasses } from './moss-field'
import { FIXED_POINT_SCALE, type MossGrid } from './moss-grid'
import { mossCover, type PlacementContext } from './moss-placement'

// How far below its face a blob still counts, as a fraction of its radius. The body has to
// dip into the model to stay attached; any deeper and it would poke out under thin parts.
const KEEL_PER_RADIUS = 0.35

export interface SplatContext extends PlacementContext {
  grid: MossGrid
}

/**
 * One surface sample's blob: how strongly it counts (where the moss can grow) and how big
 * it is. Moss grows in domed cushions, so a low noise swells blobs into mounds with
 * hollows between them; each blob also gets its own random size.
 */
const shapeBlob = (
  position: Node<'vec3'>,
  normal: Node<'vec3'>,
  index: Node<'uint'>,
  context: SplatContext
) => {
  const { settings, grid } = context
  const weight = mossCover(position, normal, context, 8)
  const cushion = mx_noise_float(position.div(settings.cushionSize)).mul(settings.cushionStrength)
  const lump = hash(index.toFloat().mul(4).add(settings.seed.mul(7919)).add(1))
    .mul(2)
    .sub(1)
    .mul(settings.lumpiness)
    .add(1)
  const radius = grid.uniforms.radius.mul(max(cushion.add(1), 0.25)).mul(lump)
  return { weight, radius }
}

/** First and last cell a blob at `centre` with `radius` can touch along one axis. */
const cellRange = (
  centre: Node<'float'>,
  radius: Node<'float'>,
  origin: Node<'float'>,
  cell: Node<'float'>,
  size: Node<'float'>
) => ({
  first: clamp(floor(centre.sub(radius).sub(origin).div(cell)), 0, size.sub(1)).toInt(),
  last: clamp(ceil(centre.add(radius).sub(origin).div(cell)), 0, size.sub(1)).toInt()
})

/**
 * One thread per surface sample: decide its blob and add the blob's soft field into every
 * grid cell it covers. Each blob adds (1 − r²/R²)³ (Wyvill's soft-object kernel), cut off a
 * little way below the face it sits on, so the body stays sunk into the model — attached
 * everywhere, thinning to nothing at its edges — without leaking out underneath.
 */
export const createSplatPass = (
  samples: SurfaceSamples,
  context: SplatContext,
  sums: ReturnType<typeof createFieldPasses>['sums']
) => {
  const positions = storage(samples.positions, 'vec4', Math.max(1, samples.count))
  const normals = storage(samples.normals, 'vec4', Math.max(1, samples.count))
  const { grid, settings } = context
  const { origin, cellSize, size, activeShare } = grid.uniforms

  return Fn(() => {
    If(instanceIndex.greaterThanEqual(uint(samples.count)), () => {
      Return()
    })

    // A random share of the samples becomes blobs, as many per m² as the thickness calls for.
    const rank = hash(instanceIndex.toFloat().mul(4).add(settings.seed.mul(7919)))
    If(rank.greaterThanEqual(activeShare), () => {
      Return()
    })

    const position = positions.element(instanceIndex).xyz.toVar()
    const faceNormal = normals.element(instanceIndex).xyz.toVar()
    const blob = shapeBlob(position, faceNormal, instanceIndex, context)
    const weight = blob.weight.toVar()
    If(weight.lessThan(0.02), () => {
      Return()
    })

    const radius = blob.radius.toVar()
    const radiusSquared = radius.mul(radius).toVar()
    const keel = radius.mul(KEEL_PER_RADIUS).toVar()

    const xs = cellRange(position.x, radius, origin.x, cellSize, size.x)
    const ys = cellRange(position.y, radius, origin.y, cellSize, size.y)
    const zs = cellRange(position.z, radius, origin.z, cellSize, size.z)

    loopInclusive('cz', zs.first, zs.last, (cz) => {
      loopInclusive('cy', ys.first, ys.last, (cy) => {
        loopInclusive('cx', xs.first, xs.last, (cx) => {
          const point = origin.add(vec3(cx, cy, cz).mul(cellSize))
          const offset = point.sub(position)
          const distanceSquared = dot(offset, offset)
          If(distanceSquared.lessThan(radiusSquared), () => {
            const above = smoothstep(keel.negate(), float(0), dot(offset, faceNormal))
            const falloff = float(1).sub(distanceSquared.div(radiusSquared))
            const contribution = weight.mul(falloff.mul(falloff).mul(falloff)).mul(above)
            const fixedPoint = contribution.mul(FIXED_POINT_SCALE).toUint()
            If(fixedPoint.greaterThan(uint(0)), () => {
              atomicAdd(sums.element(cellIndexOf(int(cx), int(cy), int(cz), grid)), fixedPoint)
            })
          })
        })
      })
    })
  })().compute(Math.max(1, samples.count))
}
