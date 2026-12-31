import {
  Box3,
  Group,
  Mesh,
  MeshStandardMaterial,
  TorusGeometry,
  Vector3,
  type Object3D
} from 'three'
import type { WebGPURenderer } from 'three/webgpu'
import { createDemoGltfLoader } from '@/utils/demos/demoGltf'
import { OCCLUDER_LAYER } from './SkyMaps'

/** glTF loading for any `.glb` / `.gltf` the visitor brings. */
export const createModelLoader = (renderer: WebGPURenderer) => {
  const { loader, ktx2, dispose } = createDemoGltfLoader()
  ktx2.detectSupport(renderer)

  // A self-contained .glb or a .gltf with embedded buffers; external files can't be reached.
  const loadModelFromFile = async (file: File) =>
    (await loader.parseAsync(await file.arrayBuffer(), '')).scene

  return { loadModelFromFile, dispose }
}

/**
 * The starting model: a torus standing on its rim. A plain primitive shows every part of the
 * snow at once — a rounded crest that holds it, flanks too steep to, and an inner rim that
 * the ring's top shelters until the wind slants the fall into it.
 */
export const createTorusModel = () => {
  const torus = new Mesh(
    new TorusGeometry(1, 0.38, 96, 256),
    new MeshStandardMaterial({ color: '#4b5058', roughness: 0.55, metalness: 0.1 })
  )
  return new Group().add(torus)
}

/**
 * Scales the model so its longest side is `size` and centres it on the origin, floating —
 * there is no ground. Models are expected Y-up, as glTF already is.
 */
export const fitModel = (model: Object3D, size: number) => {
  const bounds = new Box3().setFromObject(model)
  const scale = size / Math.max(...bounds.getSize(new Vector3()).toArray())
  const center = bounds.getCenter(new Vector3())
  // Scaling about the model's own origin, then shifting, keeps any position it came with.
  model.position.sub(center).multiplyScalar(scale)
  model.scale.multiplyScalar(scale)
  model.updateMatrixWorld(true)
}

/** Casts and catches the sun's shadow, and blocks falling snow (the sky maps see it). */
export const makeSnowOccluder = (model: Object3D) => {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.castShadow = true
    object.receiveShadow = true
    object.layers.enable(OCCLUDER_LAYER)
  })
}

const isModelFile = (file: File) => /\.(glb|gltf)$/i.test(file.name)

/** Opens the system file picker for a glTF model; resolves null if nothing was chosen. */
export const pickModelFile = () =>
  new Promise<File | null>((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.glb,.gltf'
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null))
    input.addEventListener('cancel', () => resolve(null))
    input.click()
  })

/** Lets a model file be dropped anywhere on the page. Returns the cleanup. */
export const listenForDroppedModels = (onModelFile: (file: File) => void) => {
  const allowDrop = (event: DragEvent) => event.preventDefault()
  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    const file = event.dataTransfer?.files[0]
    if (file && isModelFile(file)) onModelFile(file)
  }

  window.addEventListener('dragover', allowDrop)
  window.addEventListener('drop', handleDrop)

  return () => {
    window.removeEventListener('dragover', allowDrop)
    window.removeEventListener('drop', handleDrop)
  }
}
