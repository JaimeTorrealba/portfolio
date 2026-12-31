// Hair material LUT textures and head diffuse texture, ported from the
// original demo's LoadTextureImage / SetHairMaterial. Each texture starts as a
// 1x1 placeholder with the original default color so the scene renders before
// the images arrive. GI.png stores a 3D texture as vertically stacked slices.
import * as THREE from 'three'

export interface TextureUniform {
  value: THREE.Texture
}

const makePlaceholder2D = (rgba: number[]) => {
  const tex = new THREE.DataTexture(new Uint8Array(rgba), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType)
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

const makePlaceholder3D = (rgba: number[]) => {
  const tex = new THREE.Data3DTexture(new Uint8Array(rgba), 1, 1, 1)
  tex.format = THREE.RGBAFormat
  tex.type = THREE.UnsignedByteType
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}

const configure2D = (tex: THREE.Texture) => {
  tex.flipY = false
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.NoColorSpace
  return tex
}

const load2D = (url: string, uniform: TextureUniform, onLoad: () => void) => {
  new THREE.TextureLoader().load(url, (tex) => {
    uniform.value = configure2D(tex)
    onLoad()
  })
}

// Reads an image whose height is a multiple of its width as depth = height/width
// stacked slices of a 3D texture.
const imageToTexture3D = (image: HTMLImageElement) => {
  const w = image.width
  const h = w
  const d = image.height / h
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, image.width, image.height).data
  const tex = new THREE.Data3DTexture(new Uint8Array(data.buffer), w, h, d)
  tex.format = THREE.RGBAFormat
  tex.type = THREE.UnsignedByteType
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.wrapR = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

const load3D = (url: string, uniform: TextureUniform, onLoad: () => void) => {
  new THREE.ImageLoader().load(url, (image) => {
    uniform.value = imageToTexture3D(image)
    onLoad()
  })
}

// The { N_TT_R, N_TRT, N_TT_R_GI, N_TRT_GI, GI, M_GI } uniform objects; loadHairMaterial
// switches materials (only std_blond ships with this demo, but any folder with the same
// file set under /materials works).
export const createHairLUTUniforms = () => ({
  N_TT_R: { value: makePlaceholder2D([13, 11, 9, 5]) } as TextureUniform,
  N_TRT: { value: makePlaceholder2D([17, 13, 8, 255]) } as TextureUniform,
  N_TT_R_GI: { value: makePlaceholder2D([42, 38, 31, 5]) } as TextureUniform,
  N_TRT_GI: { value: makePlaceholder2D([22, 19, 13, 255]) } as TextureUniform,
  GI: { value: makePlaceholder3D([34, 24, 12, 255]) } as TextureUniform,
  M_GI: { value: makePlaceholder2D([29, 34, 49, 255]) } as TextureUniform
})

export type HairLUTUniforms = ReturnType<typeof createHairLUTUniforms>

export const loadHairMaterial = (name: string, uniforms: HairLUTUniforms, onLoad: () => void) => {
  const base = `/demos/assets/hair-mesh/materials/${name}/`
  load2D(base + 'N_TT_R.png', uniforms.N_TT_R, onLoad)
  load2D(base + 'N_TRT.png', uniforms.N_TRT, onLoad)
  load2D(base + 'N_TT_R_GI.png', uniforms.N_TT_R_GI, onLoad)
  load2D(base + 'N_TRT_GI.png', uniforms.N_TRT_GI, onLoad)
  load2D(base + 'M_GI.png', uniforms.M_GI, onLoad)
  load3D(base + 'GI.png', uniforms.GI, onLoad)
}

export const createHeadTextureUniform = (onLoad: () => void) => {
  const uniform: TextureUniform = { value: makePlaceholder2D([240, 167, 134, 255]) }
  load2D('/demos/assets/hair-mesh/models/july.jpg', uniform, onLoad)
  return uniform
}

// Swaps the head diffuse texture, e.g. when switching to a head model whose
// UV layout doesn't match the July head's (the July photo texture would
// otherwise be sampled through the wrong UVs and look badly distorted).
export const loadHeadTexture = (url: string, uniform: TextureUniform, onLoad: () => void) => {
  load2D(url, uniform, onLoad)
}
