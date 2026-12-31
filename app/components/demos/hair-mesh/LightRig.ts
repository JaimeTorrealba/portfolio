// Light matrices, ported from the original demo's MatrixLight / MatrixMVPLight /
// MVLightDir. The original arrays are column-major, matching Matrix3/Matrix4.fromArray.
import * as THREE from 'three'

const lightScale = 1

// world -> light space (3x3, includes lightScale)
export const matrixLight = (rot: number, tilt: number, target = new THREE.Matrix3()) => {
  const cm = Math.cos(rot)
  const sm = Math.sin(rot)
  const c = Math.cos(tilt)
  const s = Math.sin(tilt)
  const r = lightScale
  return target.fromArray([r * cm, r * s * sm, -r * c * sm, 0, r * c, r * s, -r * sm, r * s * cm, -r * c * cm])
}

// world -> light clip space (4x4 used as the shadow-pass mvp)
export const matrixMVPLight = (rot: number, tilt: number, target = new THREE.Matrix4()) => {
  const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = matrixLight(rot, tilt).elements
  return target.fromArray([m0, m1, m2, 0, m3, m4, m5, 0, m6, m7, m8, 0, 0, 0, 0, 1])
}

// world-space direction pointing toward the light
export const lightWorldDir = (rot: number, tilt: number, target = new THREE.Vector3()) => {
  const c = Math.cos(tilt)
  const s = Math.sin(tilt)
  return target.set(c * Math.sin(rot), -s, c * Math.cos(rot))
}
