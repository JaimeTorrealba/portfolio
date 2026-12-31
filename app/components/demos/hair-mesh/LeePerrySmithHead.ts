// LeePerrySmith face-scan model: swaps in a different head display mesh
// while leaving the hairmesh guide cage completely untouched (the guide
// cage stays shaped/sized for the original July head, so this only
// "barely matches" the new head, by design - see the alignment below).
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { hairmesh_verts as july_hairmesh_verts } from './data/JulyHairmesh'
import { obj_vert_pos as july_head_positions } from './data/JulyLow'
import { extractHeadArrays } from './HairMeshBuilder'
import { boundsOf } from './HairMeshMath'
import type { HeadArrays, Vec3 } from './HairMeshTypes'

const LEE_PERRY_SMITH_MODEL = '/demos/assets/hair-mesh/models/LeePerrySmith/LeePerrySmith.glb'

// nudge it up slightly, in the same ~2-unit normalized space buildSceneData produces
// (matching its modelShift convention)
const Y_OFFSET_NORMALIZED = 0.1

const headBounds = boundsOf(
  (i) => [july_head_positions[3 * i]!, july_head_positions[3 * i + 1]!, july_head_positions[3 * i + 2]!],
  july_head_positions.length / 3
)

let cachedLeePerrySmith: HeadArrays | null = null

const loadFirstMeshGeometry = async () => {
  const gltf = await new GLTFLoader().loadAsync(LEE_PERRY_SMITH_MODEL)
  gltf.scene.updateMatrixWorld(true)
  let mesh: THREE.Mesh | undefined
  gltf.scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && !mesh) mesh = o as THREE.Mesh
  })
  if (!mesh) throw new Error('hair-mesh: the LeePerrySmith model has no mesh')
  const geometry = mesh.geometry.clone()
  geometry.applyMatrix4(mesh.matrixWorld)
  return geometry
}

// 180deg rotation about Y (about the model's own center), then scale + recenter onto the July head.
const alignToJulyHead = (pos: THREE.BufferAttribute, nrm: THREE.BufferAttribute | undefined) => {
  const leeBounds = boundsOf((i) => [pos.getX(i), pos.getY(i), pos.getZ(i)], pos.count)
  const scale = (Math.max(...headBounds.size) / Math.max(...leeBounds.size)) * 0.9
  for (let i = 0; i < pos.count; ++i) {
    const dx = pos.getX(i) - leeBounds.center[0]
    const dy = pos.getY(i) - leeBounds.center[1]
    const dz = pos.getZ(i) - leeBounds.center[2]
    pos.setXYZ(i, -dx * scale + headBounds.center[0], dy * scale + headBounds.center[1], -dz * scale + headBounds.center[2])
    if (nrm) nrm.setXYZ(i, -nrm.getX(i), nrm.getY(i), -nrm.getZ(i))
  }
}

// Converts Y_OFFSET_NORMALIZED to raw units using the exact scale buildSceneData will
// derive from this head + the default hairmesh cage's combined bounding box.
const raiseHead = (pos: THREE.BufferAttribute) => {
  const combined = boundsOf(
    (i): Vec3 => (i < pos.count ? [pos.getX(i), pos.getY(i), pos.getZ(i)] : july_hairmesh_verts[i - pos.count]!.p),
    pos.count + july_hairmesh_verts.length
  )
  const normScale = 2 / Math.max(...combined.size)
  const yOffsetRaw = Y_OFFSET_NORMALIZED / normScale
  for (let i = 0; i < pos.count; ++i) pos.setY(i, pos.getY(i) + yOffsetRaw)
}

// Loads LeePerrySmith.glb and rescales/repositions it (uniform scale + translate only, no
// reshaping) so its bounding box roughly matches the default head's, then returns the same
// head-array shape as extractHeadArrays. Does not call buildHairMeshFromGeometry - callers
// should leave the hairmesh_* buildSceneData options at their defaults so the original
// hand-authored guide cage is reused as-is.
export const loadLeePerrySmithHeadArrays = async () => {
  if (cachedLeePerrySmith) return cachedLeePerrySmith
  const geometry = await loadFirstMeshGeometry()
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute
  const nrm = geometry.getAttribute('normal') as THREE.BufferAttribute | undefined
  alignToJulyHead(pos, nrm)
  raiseHead(pos)
  pos.needsUpdate = true
  if (nrm) nrm.needsUpdate = true
  cachedLeePerrySmith = extractHeadArrays(geometry)
  geometry.dispose()
  return cachedLeePerrySmith
}
