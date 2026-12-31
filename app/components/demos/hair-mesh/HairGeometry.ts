// Geometry builders, ported from the original demo's UpdateHairInstance()
// and vertex-buffer setup in InitRendering().
import * as THREE from 'three'
import { stripToTriangles } from './HairMeshMath'
import type { SceneData, Vec2 } from './HairMeshTypes'

// The "position" attributes built here hold curve/scalp texture coordinates,
// not spatial positions, so Three cannot compute a meaningful bounding sphere
// (and NaNs for the vec2 ones). Give every geometry a fixed sphere covering
// the [-1,1] model space; frustum culling is disabled on the objects anyway.
const fakeBoundingSphere = <Geometry extends THREE.BufferGeometry>(geometry: Geometry) => {
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 2)
  return geometry
}

const CURVE_BIAS = 0.5

// Curve texture coordinates of strand point w: [t1, t2, t, w].
const curvePoint = (w2t: SceneData['w2t'], w: number) => {
  const t = w2t(w)
  return [t[1], t[2], t[0], w]
}

interface HairInstanceRequest {
  numHairVerts: number
  renderMode: number
  hairWidth: number
  resolution: number
  w2t: SceneData['w2t']
  maxLevel: number
}

interface StrandAttributes {
  hairPos: number[]
  hairPos2: number[]
  hairTexW: number[]
}

const buildLineStrandAttributes = ({ numHairVerts, w2t, maxLevel }: HairInstanceRequest): StrandAttributes => {
  // tex_uw/tex_v have maxLevel+1 depth layers; w must be remapped to sample their texel centers
  const texWscale = maxLevel / (maxLevel + 1)
  const texWshift = 0.5 / (maxLevel + 1)
  const strand: StrandAttributes = { hairPos: [], hairPos2: [], hairTexW: [] }
  for (let i = 0; i < numHairVerts; ++i) {
    const w = Math.pow(i / (numHairVerts - 1), CURVE_BIAS)
    const di = w < 0.5 ? 1 : -1
    const w2 = Math.pow((i + di) / (numHairVerts - 1), CURVE_BIAS)
    const [t1, t2, t] = curvePoint(w2t, w2)
    strand.hairPos.push(...curvePoint(w2t, w))
    strand.hairPos2.push(t1!, t2!, t!, di / (numHairVerts - 1))
    strand.hairTexW.push(w * texWscale + texWshift, w2 * texWscale + texWshift)
  }
  return strand
}

// Each line vertex doubled into a ribbon edge pair, with -width / +width as the third texW value.
const widenToRibbon = ({ hairPos, hairPos2, hairTexW }: StrandAttributes, width: number): StrandAttributes => {
  const ribbon: StrandAttributes = { hairPos: [], hairPos2: [], hairTexW: [] }
  for (let i = 0; i < hairTexW.length / 2; ++i) {
    const pos = hairPos.slice(4 * i, 4 * i + 4)
    const pos2 = hairPos2.slice(4 * i, 4 * i + 4)
    const texW = hairTexW.slice(2 * i, 2 * i + 2)
    ribbon.hairPos.push(...pos, ...pos)
    ribbon.hairPos2.push(...pos2, ...pos2)
    ribbon.hairTexW.push(...texW, -width, ...texW, width)
  }
  return ribbon
}

// Instanced hair-guide geometry. Every instance shares the same per-vertex
// attributes (position/pos2/texW hold curve texture coordinates, not real
// positions); the vertex shader places each strand from the hair-mesh texture.
// renderMode 0: line strips; renderMode 1: triangle strips (converted to
// an indexed triangle list, since Three.js Meshes only draw gl.TRIANGLES).
export const buildHairInstanceGeometry = (request: HairInstanceRequest) => {
  const { numHairVerts, renderMode, hairWidth, resolution } = request
  const lines = buildLineStrandAttributes(request)
  const isRibbon = renderMode > 0
  const strand = isRibbon ? widenToRibbon(lines, hairWidth / resolution) : lines

  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(strand.hairPos), 4))
  geometry.setAttribute('pos2', new THREE.BufferAttribute(new Float32Array(strand.hairPos2), 4))
  geometry.setAttribute('texW', new THREE.BufferAttribute(new Float32Array(strand.hairTexW), isRibbon ? 3 : 2))
  if (isRibbon) {
    // triangle-strip order over the 2*numHairVerts vertices
    const strip = Array.from({ length: numHairVerts * 2 }, (_, i) => i)
    geometry.setIndex(stripToTriangles(strip))
  }
  return fakeBoundingSphere(geometry)
}

// Hair-mesh curve overlay: one instanced line strip per hair-mesh texel column.
export const buildHairmeshCurveGeometry = ({ numCurveVerts, w2t }: { numCurveVerts: number; w2t: SceneData['w2t'] }) => {
  const hmCurvePos = Array.from({ length: numCurveVerts }, (_, i) =>
    curvePoint(w2t, Math.pow(i / (numCurveVerts - 1), CURVE_BIAS))
  ).flat()
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hmCurvePos), 4))
  return fakeBoundingSphere(geometry)
}

interface HairmeshLineRequest {
  bundleLayout: Vec2[]
  texWidth: number
  texHeight: number
}

// Hair-mesh level lines overlay: quad outlines per bundle, instanced per level.
export const buildHairmeshLineGeometry = ({ bundleLayout, texWidth, texHeight }: HairmeshLineRequest) => {
  const pos = bundleLayout.flatMap(([px, py]) => {
    const corners: Vec2[] = [
      [px + 0.5, py + 0.5],
      [px + 1.5, py + 0.5],
      [px + 1.5, py + 1.5],
      [px + 0.5, py + 1.5]
    ]
    return corners.flatMap((a, e) => {
      const b = corners[(e + 1) % 4]!
      return [a[0] / texWidth, a[1] / texHeight, b[0] / texWidth, b[1] / texHeight]
    })
  })
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 2))
  return fakeBoundingSphere(geometry)
}

// Light-direction indicator lines.
export const buildLightGeometry = () => {
  // prettier-ignore
  const lightVerts = [
    0, 0, 0,
    0, 0, -0.9,
    -0.1, -0.1, -0.9,
    0.1, -0.1, -0.9,
    0.1, -0.1, -0.9,
    0.1, 0.1, -0.9,
    0.1, 0.1, -0.9,
    -0.1, 0.1, -0.9,
    -0.1, 0.1, -0.9,
    -0.1, -0.1, -0.9
  ]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lightVerts), 3))
  return fakeBoundingSphere(geometry)
}

// Subdivided unit quad in [0,1]^2, used to rasterize each bundle's scalp patch
// into the clump texture (original used an indexed triangle strip).
export const buildGridGeometry = (quadRes = 32) => {
  const verts = new Float32Array((quadRes + 1) * (quadRes + 1) * 2)
  for (let y = 0, i = 0; y <= quadRes; ++y) {
    for (let x = 0; x <= quadRes; ++x) {
      verts[i++] = x / quadRes
      verts[i++] = y / quadRes
    }
  }
  const indices: number[] = []
  for (let y = 0; y < quadRes; ++y) {
    for (let x = 0; x < quadRes; ++x) {
      const j = y * (quadRes + 1) + x
      indices.push(j, j + quadRes + 1, j + 1)
      indices.push(j + 1, j + quadRes + 1, j + quadRes + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(verts, 2))
  geometry.setIndex(indices)
  return fakeBoundingSphere(geometry)
}

// Fullscreen quad in [0,1]^2 for the clump-extension pass.
export const buildFullscreenQuadGeometry = () => {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2))
  geometry.setIndex([0, 1, 2, 2, 1, 3])
  return fakeBoundingSphere(geometry)
}
