// glTF loading shared by the demos: models are Draco-compressed with KHR_texture_basisu
// textures, and both decoders are served from public/ so every demo works offline.
import { Mesh, Texture, type Material, type Object3D } from 'three'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js'

const DRACO_DECODER_PATH = '/demos/assets/draco/'
const BASIS_TRANSCODER_PATH = '/demos/assets/basis/'

// KTX2 reads its transcode target off the live backend, so the caller still has to run
// ktx2.detectSupport(renderer) once the renderer is up, before anything loads.
export const createDemoGltfLoader = () => {
  const draco = new DRACOLoader().setDecoderPath(DRACO_DECODER_PATH)
  const ktx2 = new KTX2Loader().setTranscoderPath(BASIS_TRANSCODER_PATH)
  const loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2)
  const dispose = () => {
    draco.dispose()
    ktx2.dispose()
  }
  return { loader, ktx2, dispose }
}

// Every texture slot is swept rather than naming each one, so maps nobody listed still go.
const disposeMaterial = (material: Material) => {
  for (const value of Object.values(material)) {
    if (value instanceof Texture) value.dispose()
  }
  material.dispose()
}

// Frees the geometry, materials and textures of every mesh in a loaded model.
export const disposeModel = (model: Object3D) => {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
    materials.forEach(disposeMaterial)
  })
}
