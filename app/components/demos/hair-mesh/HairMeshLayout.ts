// Topology of the guide cage, ported from the original demo's InitRendering(): model
// rescaling, the level of every guide vertex and the 2x2 atlas layout of the bundles.
import type { BundleLayoutGrid, HairmeshVert, Vec2, Vec3 } from './HairMeshTypes'

export const modelShift: Vec3 = [0, -0.2, 0]

const BOUNDS_START = 99999

// Scales the head and the cage together to fit a 2-unit box, centred, then shifts them by
// modelShift. Both arrays are changed in place.
export const normalizeModelPositions = (headPositions: number[], verts: HairmeshVert[]) => {
  const posMin: Vec3 = [BOUNDS_START, BOUNDS_START, BOUNDS_START]
  const posMax: Vec3 = [-BOUNDS_START, -BOUNDS_START, -BOUNDS_START]
  const includeValue = (value: number, axis: number) => {
    posMin[axis] = Math.min(value, posMin[axis]!)
    posMax[axis] = Math.max(value, posMax[axis]!)
  }
  for (let i = 0; i < headPositions.length; i += 3) {
    for (let j = 0; j < 3; ++j) includeValue(headPositions[i + j]!, j)
  }
  verts.forEach(({ p }) => p.forEach(includeValue))

  const center: Vec3 = [
    (posMax[0] + posMin[0]) / 2,
    (posMax[1] + posMin[1]) / 2,
    (posMax[2] + posMin[2]) / 2
  ]
  const scale = 2 / Math.max(posMax[0] - posMin[0], posMax[1] - posMin[1], posMax[2] - posMin[2])
  const normalizeValue = (value: number, axis: number) =>
    (value - center[axis]!) * scale + modelShift[axis]!

  for (let i = 0; i < headPositions.length; i += 3) {
    for (let j = 0; j < 3; ++j) headPositions[i + j] = normalizeValue(headPositions[i + j]!, j)
  }
  verts.forEach(({ p }) => {
    for (let j = 0; j < 3; ++j) p[j] = normalizeValue(p[j]!, j)
  })
}

// The level of every guide vertex (0 at the root), and the deepest level of any bundle.
export const computeVertLevels = (verts: HairmeshVert[], bundles: number[][]) => {
  let maxLevel = 0
  const vertLevels = new Array<number>(verts.length)
  for (const bundle of bundles) {
    let level = -1
    let v = bundle[0]!
    while (v >= 0) {
      v = verts[v]!.prev
      level++
    }
    if (maxLevel < level) maxLevel = level
    for (const tipVert of bundle) {
      let vert = tipVert
      for (let l = level; l >= 0; --l) {
        vertLevels[vert] = l
        vert = verts[vert]!.prev
      }
    }
  }
  return { vertLevels, maxLevel }
}

// A triangle bundle fills its 2x2 atlas cell by repeating its last corner in the fourth texel.
const fourthCorner = (bundle: number[]) => (bundle.length === 4 ? bundle[3]! : bundle[2]!)

const cellCorners = (layout: BundleLayoutGrid, [x, y]: Vec2) => [
  layout[y]![x],
  layout[y]![x + 1],
  layout[y + 1]![x + 1],
  layout[y + 1]![x]
]

const reportLayoutError = (layout: BundleLayoutGrid, cell: Vec2, bundle: number[]) => {
  console.log(
    `Hair mesh layout error: [${cellCorners(layout, cell).join(', ')}] != [${bundle[0]}, ${bundle[1]}, ${bundle[2]}, ${bundle[3]}]`
  )
}

const isCellMatching = (layout: BundleLayoutGrid, cell: Vec2, bundle: number[]) => {
  const [c0, c1, c2, c3] = cellCorners(layout, cell)
  return c0 === bundle[0] && c1 === bundle[1] && c2 === bundle[2] && c3 === fourthCorner(bundle)
}

// Rows of ids per atlas texel, one 2x2 cell per bundle, then checked back against the bundles.
export const generateBundleLayout = (bundles: number[][], bundleLayout: Vec2[]): BundleLayoutGrid => {
  const layout: BundleLayoutGrid = []
  bundleLayout.forEach(([x, y], i) => {
    const bundle = bundles[i]!
    layout[y] ??= []
    layout[y + 1] ??= []
    layout[y]![x] = bundle[0]!
    layout[y]![x + 1] = bundle[1]!
    layout[y + 1]![x + 1] = bundle[2]!
    layout[y + 1]![x] = fourthCorner(bundle)
  })
  bundleLayout.forEach((cell, i) => {
    const bundle = bundles[i]!
    if (!isCellMatching(layout, cell, bundle)) reportLayoutError(layout, cell, bundle)
  })
  return layout
}
