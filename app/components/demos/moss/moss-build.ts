import { Box3, Sphere, type Object3D, type Scene, type Vector3 } from 'three'
import type { ComputeNode, UniformNode, WebGPURenderer } from 'three/webgpu'
import { createSkyMap } from '../snow/sky-maps'
import { createSurfaceSamples, type SurfaceSamples } from '../snow/surface-samples'
import { createFieldPasses } from './moss-field'
import { createMossGrid } from './moss-grid'
import { createMossMesher } from './moss-mesher'
import type { MossSettings } from './moss-settings'
import { createSplatPass, type SplatContext } from './moss-splat'
import { createStalkScatter } from './moss-stalks'

/**
 * The moss body, built entirely on the GPU the same way the snow demo builds snow: blobs on
 * every face that can hold moss, melted into one mesh by Surface Nets — then the spore
 * stalks scattered over it. Each build is a handful of compute passes, cheap enough to
 * re-run on every slider step. Nothing runs when nothing changed.
 *
 * The one difference from snow is the direction: instead of the sky, the light map looks
 * from the directional light, and moss grows where it doesn't reach.
 */
export const createMossBuild = (
  settings: MossSettings,
  toLight: UniformNode<'vec3', Vector3>,
  stalkIndexCount: number
) => {
  const lightMap = createSkyMap()
  const grid = createMossGrid()
  const field = createFieldPasses(grid)
  const mesher = createMossMesher(grid, settings)
  const stalks = createStalkScatter(mesher.buffers, grid, settings, stalkIndexCount)
  const context: SplatContext = { settings, grid, lightMap, toLight }

  const modelBox = new Box3()
  const mapBounds = new Sphere()
  let samples: SurfaceSamples | null = null
  let splat: ComputeNode | null = null
  let isMapStale = true
  let isMossStale = true
  // WebGPU fixes a buffer's usage when it is created, and three creates it for whichever
  // use comes first. The mesh's index buffer must be created by a draw (as an index buffer,
  // which three also makes writable by compute); created by a compute pass first, it can
  // never be bound as an index buffer. So nothing is built until the empty mesh has drawn.
  let hasMeshDrawn = false
  const markMeshDrawn = () => (hasMeshDrawn = true)

  const disposeModelPasses = () => {
    splat?.dispose()
    splat = null
    samples = null
  }

  /** The model must already be placed, and on the occluder layer. */
  const setModel = (model: Object3D) => {
    disposeModelPasses()
    samples = createSurfaceSamples(model)
    splat = createSplatPass(samples, context, field.sums)
    modelBox.setFromObject(model)
    modelBox.getBoundingSphere(mapBounds)
    // A little margin, so the map also covers moss on the model's outermost faces.
    mapBounds.radius *= 1.3
    isMapStale = true
  }

  const markLightChanged = () => (isMapStale = true)
  const markMossChanged = () => (isMossStale = true)

  /** Call once per frame, before rendering; it only does work when something changed. */
  const update = (renderer: WebGPURenderer, scene: Scene) => {
    if (!samples || !splat || !hasMeshDrawn) return
    if (isMapStale) {
      lightMap.render(renderer, scene, mapBounds, toLight.value)
      isMapStale = false
      isMossStale = true
    }
    if (!isMossStale) return

    grid.layOut(modelBox, settings, samples.density)
    renderer.compute([field.clear, splat, field.resolve, ...mesher.passes, ...stalks.passes])
    isMossStale = false
  }

  const dispose = () => {
    disposeModelPasses()
    lightMap.dispose()
    mesher.buffers.bodyGeometry.dispose()
    mesher.buffers.shellGeometry.dispose()
  }

  return {
    bodyGeometry: mesher.buffers.bodyGeometry,
    shellGeometry: mesher.buffers.shellGeometry,
    stalks,
    grid,
    lightMap,
    setModel,
    markMeshDrawn,
    markLightChanged,
    markMossChanged,
    update,
    dispose
  }
}

export type MossBuild = ReturnType<typeof createMossBuild>
