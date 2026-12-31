// GPU textures and the head geometry built from the baked Hair Mesh data. Float textures
// use half floats (RGBA16F), matching the original internal formats.
import * as THREE from 'three'
import { noise_data, noise_size } from './data/NoiseData'
import { stripToTriangles, toHalf } from './HairMeshMath'
import type { HeadArrays } from './HairMeshTypes'

export const makeHairmeshTexture3D = (rgbaHalfData: Uint16Array, width: number, height: number, depth: number) => {
  const tex = new THREE.Data3DTexture(rgbaHalfData, width, height, depth)
  tex.format = THREE.RGBAFormat
  tex.type = THREE.HalfFloatType
  tex.minFilter = THREE.LinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.wrapR = THREE.ClampToEdgeWrapping
  tex.needsUpdate = true
  return tex
}

export const makeUvTexture = (uvData: number[], width: number, height: number) => {
  const texUV = new THREE.DataTexture(toHalf(uvData), width, height, THREE.RGFormat, THREE.HalfFloatType)
  texUV.minFilter = THREE.LinearFilter
  texUV.magFilter = THREE.LinearFilter
  texUV.wrapS = THREE.ClampToEdgeWrapping
  texUV.wrapT = THREE.ClampToEdgeWrapping
  texUV.needsUpdate = true
  return texUV
}

export const makeNoiseTexture = () => {
  const noiseTexels = noise_size * noise_size * noise_size
  const noiseRGBA = new Uint8Array(noiseTexels * 4)
  for (let i = 0; i < noiseTexels; ++i) {
    noiseRGBA[4 * i] = noise_data[3 * i]!
    noiseRGBA[4 * i + 1] = noise_data[3 * i + 1]!
    noiseRGBA[4 * i + 2] = noise_data[3 * i + 2]!
    noiseRGBA[4 * i + 3] = 255
  }
  const texNoise = new THREE.Data3DTexture(noiseRGBA, noise_size, noise_size, noise_size)
  texNoise.format = THREE.RGBAFormat
  texNoise.type = THREE.UnsignedByteType
  texNoise.minFilter = THREE.LinearFilter
  texNoise.magFilter = THREE.LinearFilter
  texNoise.wrapS = THREE.RepeatWrapping
  texNoise.wrapT = THREE.RepeatWrapping
  texNoise.wrapR = THREE.RepeatWrapping
  texNoise.needsUpdate = true
  return texNoise
}

// Three only draws TRIANGLES, so the original triangle strip is converted to a list.
export const makeHeadGeometry = ({ headPositions, headNormals, headTexCoords, headIndices, headIndexMode }: HeadArrays) => {
  const headGeometry = new THREE.BufferGeometry()
  headGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(headPositions), 3))
  headGeometry.setAttribute('nrm', new THREE.BufferAttribute(new Float32Array(headNormals), 3))
  headGeometry.setAttribute('uvs', new THREE.BufferAttribute(new Float32Array(headTexCoords), 2))
  headGeometry.setIndex(headIndexMode === 'strip' ? stripToTriangles(headIndices) : Array.from(headIndices))
  return headGeometry
}
