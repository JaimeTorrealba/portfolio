import { Box3, Group, Mesh, Sphere, type Material, type Object3D } from 'three'
import { disposeModel } from '@/utils/demos/demoGltf'
import { fitModel, makeSnowOccluder } from '../snow/ModelLoading'
import type { MossBuild } from './MossBuild'

/** Every model is fitted so its longest side is this many metres. */
export const MODEL_SIZE = 4

export interface MossVisibility {
  moss: boolean
  fuzz: boolean
  stalks: boolean
}

interface MossMeshes {
  bodyMaterial: Material
  shellMaterial: Material
  stalks: Mesh
}

/** A mesh whose size is only known on the GPU, so there are no CPU bounds to cull with. */
const createGpuSizedMesh = (geometry: Mesh['geometry'], material: Material) => {
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  return mesh
}

/**
 * What hangs in the air: the current model, its moss body, the fuzz shells and the spore
 * stalks. Nothing else — no ground. The moss meshes draw whatever the GPU build last wrote,
 * so swapping the model only has to hand the new one to the build.
 */
export const createMossStage = (
  meshes: MossMeshes,
  build: MossBuild,
  markModel: (model: Object3D) => void
) => {
  const root = new Group()
  const body = createGpuSizedMesh(build.bodyGeometry, meshes.bodyMaterial)
  body.castShadow = true
  // The fuzz is finer than the shadow map can resolve; the body casts for it.
  const shells = createGpuSizedMesh(build.shellGeometry, meshes.shellMaterial)
  const stalks = meshes.stalks
  // The first (empty) draw creates the body's buffers for drawing; only then may the build
  // write to them (see markMeshDrawn in MossBuild.ts).
  body.onAfterRender = () => {
    build.markMeshDrawn()
    body.onAfterRender = () => {}
  }
  root.add(body, shells, stalks)

  // Bounding sphere of the model, which the light's shadow camera frames.
  const bounds = new Sphere()
  let model: Object3D | null = null

  const removeModel = () => {
    if (!model) return
    root.remove(model)
    disposeModel(model)
    model = null
  }

  const showModel = (next: Object3D) => {
    removeModel()
    model = next
    root.add(next)
    fitModel(next, MODEL_SIZE)
    // The occluder layer is what the light map sees; the snow demo's name for it.
    makeSnowOccluder(next)
    markModel(next)
    build.setModel(next)
    new Box3().setFromObject(next).getBoundingSphere(bounds)
  }

  /** The fuzz and the stalks only show with the moss itself. */
  const setVisibility = (shown: MossVisibility) => {
    body.visible = shown.moss
    shells.visible = shown.moss && shown.fuzz
    stalks.visible = shown.moss && shown.stalks
  }

  return { root, bounds, showModel, setVisibility, dispose: removeModel }
}

export type MossStage = ReturnType<typeof createMossStage>
