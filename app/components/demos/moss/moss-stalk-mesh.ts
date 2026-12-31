import { CylinderGeometry, Mesh, SphereGeometry, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import {
  abs,
  cameraViewMatrix,
  cross,
  float,
  instanceIndex,
  mix,
  normalGeometry,
  normalize,
  positionGeometry,
  select,
  smoothstep,
  storage,
  varying,
  vec3,
  vec4
} from 'three/tsl'
import { MeshStandardNodeMaterial } from 'three/webgpu'
import type { MossLook } from './moss-look'
import { MAX_STALKS, type StalkScatter } from './moss-stalks'

// Furthest a capsule nods sideways at the top of its stalk.
const MAX_BEND = 0.004

/**
 * One stalk in "unit stalk" space: y runs 0..1 up its height, x and z are already in
 * metres, so the shader only scales the height. A thin seta, slightly wider at its foot,
 * under an elongated capsule. Created once: its index count also sizes the indirect draw.
 */
export const createStalkGeometry = () => {
  const seta = new CylinderGeometry(0.00035, 0.0005, 1, 5, 6, true).translate(0, 0.5, 0)
  const capsule = new SphereGeometry(1, 8, 6).scale(0.0011, 0.07, 0.0011).translate(0, 1, 0)
  const stalk = mergeGeometries([seta, capsule])
  seta.dispose()
  capsule.dispose()
  return stalk
}

/**
 * Puts every instance on its stalk from the scatter's buffers: an orthonormal frame around
 * its lean, the height scaled, and a gentle bend so the capsule nods. Normals go through
 * the same frame, with the height scale's inverse, so the capsule is lit as the shape it is.
 */
const placeStalk = (scatter: StalkScatter, look: MossLook) => {
  const base = storage(scatter.bases, 'vec4', MAX_STALKS).toReadOnly().element(instanceIndex)
  const lean = storage(scatter.directions, 'vec4', MAX_STALKS).toReadOnly().element(instanceIndex)

  // Plain expressions, no toVar(): the same nodes feed the position and a varying, which
  // are built in separate passes of the vertex stage.
  const along = normalize(lean.xyz)
  const helper = select(abs(along.y).lessThan(0.99), vec3(0, 1, 0), vec3(1, 0, 0))
  const across = normalize(cross(helper, along))
  const other = cross(along, across)
  const height = look.stalkHeight.mul(base.w.mul(0.6).add(0.7))

  const local = positionGeometry
  const bend = local.y.mul(local.y).mul(lean.w.mul(MAX_BEND))
  const position = base.xyz
    .add(across.mul(local.x.add(bend)))
    .add(along.mul(local.y.mul(height)))
    .add(other.mul(local.z))

  const normal = normalGeometry
  const worldNormal = normalize(
    across.mul(normal.x).add(along.mul(normal.y.div(height))).add(other.mul(normal.z))
  )
  return { position, worldNormal }
}

/**
 * The spore stalks as one indirect draw: the scatter pass decides how many instances there
 * are. Small and thin — they read up close, and as a faint red-brown haze further away.
 */
export const createStalkMesh = (
  geometry: BufferGeometry,
  scatter: StalkScatter,
  look: MossLook
) => {
  geometry.setIndirect(scatter.drawArguments)

  const material = new MeshStandardNodeMaterial()
  const stalk = placeStalk(scatter, look)
  material.positionNode = stalk.position
  const worldNormal = normalize(varying(stalk.worldNormal, 'vStalkNormal'))
  material.normalNode = normalize(cameraViewMatrix.mul(vec4(worldNormal, 0)).xyz)

  const capsule = smoothstep(0.9, 0.95, positionGeometry.y)
  material.colorNode = mix(look.stalkColor, look.capsuleColor, capsule)
  material.roughnessNode = mix(float(0.6), float(0.35), capsule)
  material.metalness = 0

  const mesh = new Mesh(geometry, material)
  // Its instances are only known on the GPU, so there are no CPU bounds to cull with.
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  return mesh
}

