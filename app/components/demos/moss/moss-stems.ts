import {
  clamp,
  dot,
  float,
  floor,
  fract,
  fwidth,
  hash,
  length,
  max,
  mix,
  mx_noise_float,
  select,
  smoothstep,
  sqrt,
  step,
  vec3
} from 'three/tsl'
import type { Node } from 'three/webgpu'
import type { MossLook } from './moss-look'

// Keeps cell coordinates positive (the hash reads them as unsigned) for a scene ±300 m across.
const CELL_OFFSET = 32768
// Widest a stem gets at its foot, in cells. With spots kept to the middle 40% of a cell the
// stem never crosses into a neighbour, so one cell lookup is enough.
const STEM_RADIUS = 0.28
// A second, offset set of stems at this spacing fills the gaps of the first.
const SECOND_SPACING = 0.71
const SECOND_OFFSET = vec3(17.13, 5.37, 9.71)
// Stems are taller on the crowns of small tufts a couple of centimetres across.
const TUFT_WAVELENGTH = 0.02

const cellSeed = (cell: Node<'vec3'>) =>
  floor(cell.x.add(hash(cell.y.add(hash(cell.z).mul(65536))).mul(65536)))

/**
 * One stem per world-space cell, at a random spot, as a cone through the fuzz shells: the
 * shell at fraction `layer` of the fuzz height cuts it as a disc that narrows to the tip.
 * Measured across the moss surface (along it, not through it), at its root position, so a
 * stem stays one column from shell to shell.
 */
const stemAt = (
  root: Node<'vec3'>,
  normal: Node<'vec3'>,
  layer: Node<'float'>,
  maturity: Node<'float'>,
  spacing: Node<'float'>
) => {
  const scaled = root.div(spacing)
  const seed = cellSeed(floor(scaled).add(CELL_OFFSET))
  const random = (stream: number) => hash(seed.mul(8).add(stream))

  const spot = vec3(random(1), random(2), random(3)).mul(0.4).add(0.3)
  const offset = fract(scaled).sub(spot)
  const distance = length(offset.sub(normal.mul(dot(offset, normal))))

  // Young moss at a cushion's edge is sparse and short.
  const exists = step(random(6), mix(0.35, 1, maturity))
  const tuft = mx_noise_float(root.div(TUFT_WAVELENGTH)).mul(0.2).add(0.85)
  const height = random(4).mul(0.45).add(0.55).mul(tuft)
  const taper = clamp(float(1).sub(layer.div(height)), 0, 1)
  const radius = sqrt(taper).mul(STEM_RADIUS)
  const edge = max(fwidth(distance), 0.001)
  const disc = float(1).sub(smoothstep(radius.sub(edge), radius.add(edge), distance))

  return { coverage: disc.mul(exists).mul(step(0.001, taper)), shade: random(5) }
}

/**
 * How much of a fuzz shell's pixel is stem, 0..1, and a per-stem shade for colour
 * variation. Two offset sets of stems at different spacings make an even, dense carpet.
 *
 * Once a stem is smaller than a pixel it would only alias into sparkling noise, so the
 * coverage fades to its average there — with alpha to coverage, distant fuzz becomes a soft
 * velvet instead.
 */
export const mossStems = (
  root: Node<'vec3'>,
  normal: Node<'vec3'>,
  layer: Node<'float'>,
  maturity: Node<'float'>,
  look: MossLook
) => {
  const spacing = look.stemMillimetres.mul(0.001)
  const first = stemAt(root, normal, layer, maturity, spacing)
  const second = stemAt(root.add(SECOND_OFFSET), normal, layer, maturity, spacing.mul(SECOND_SPACING))
  const sharp = max(first.coverage, second.coverage)

  const footprint = length(fwidth(root))
  const detail = float(1).sub(smoothstep(spacing.mul(0.35), spacing.mul(1.1), footprint))
  const average = clamp(float(1).sub(layer.div(0.8)), 0, 1)
    .mul(0.45)
    .mul(mix(0.35, 1, maturity))

  return {
    coverage: mix(average, sharp, detail),
    shade: select(first.coverage.greaterThanEqual(second.coverage), first.shade, second.shade)
  }
}
