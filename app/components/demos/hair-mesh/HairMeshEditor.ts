// Face-drag editor for the hair-mesh guide cage.
//
// Builds one pickable face per (bundle, level > 0): the ring of 3-4 guide
// vertices of that bundle at that level. Dragging a face translates its
// vertices in a camera-parallel plane. Level-0 rings are excluded so hair
// roots stay anchored to the scalp.
//
// Edits move the CPU-side guide vertices (sceneData.hairmeshVerts) and this
// overlay, and fire onEdit on every drag move so the caller can rebake the
// hair textures live.
//
// Pointer listeners are registered on window in the capture phase so a click
// that grabs a face can stopPropagation() before OrbitControls sees it.
import * as THREE from 'three'
import type { HairmeshVert, SceneData, Vec3 } from './HairMeshTypes'

interface HairMeshEditorOptions {
  sceneData: SceneData
  camera: THREE.Camera
  domElement: HTMLElement
  requestRender: () => void
  onEdit?: () => void
}

interface FaceDrag {
  handle: number
  vids: number[]
  orig: Vec3[]
}

// Each handle: the 3-4 guide-vertex ids of one bundle ring above the scalp.
const collectHandles = (verts: HairmeshVert[], bundles: number[][]) =>
  bundles.flatMap((bundle) => {
    const rings: number[][] = []
    let ring = bundle
    while (ring[0]! >= 0) {
      rings.push(ring)
      ring = ring.map((v) => verts[v]!.prev)
    }
    return rings.slice(0, -1) // skip scalp ring
  })

// Pickable face geometry: an indexed triangle list, plus a triangle -> handle map.
const buildFaceIndex = (handles: number[][]) => {
  const handleOffsets: number[] = []
  const indices: number[] = []
  const triHandle: number[] = []
  let vertCount = 0
  handles.forEach((face, h) => {
    handleOffsets.push(vertCount)
    indices.push(vertCount, vertCount + 1, vertCount + 2)
    triHandle.push(h)
    if (face.length === 4) {
      indices.push(vertCount, vertCount + 2, vertCount + 3)
      triHandle.push(h)
    }
    vertCount += face.length
  })
  return { handleOffsets, indices, triHandle, vertCount }
}

const createOverlay = (geometry: THREE.BufferGeometry) => {
  const facesMesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ color: 0x3399ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false })
  )
  facesMesh.frustumCulled = false
  // hovered / dragged face outline
  const outlineGeometry = new THREE.BufferGeometry()
  outlineGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 3), 3))
  outlineGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 2)
  const outline = new THREE.LineLoop(outlineGeometry, new THREE.LineBasicMaterial({ color: 0xffcc00 }))
  outline.frustumCulled = false
  outline.visible = false
  const object = new THREE.Group()
  object.add(facesMesh, outline)
  object.visible = false
  return { facesMesh, outline, object }
}

export const createHairMeshEditor = ({ sceneData, camera, domElement, requestRender, onEdit }: HairMeshEditorOptions) => {
  const verts = sceneData.hairmeshVerts
  const handles = collectHandles(verts, sceneData.hairmeshBundles)
  const { handleOffsets, indices, triHandle, vertCount } = buildFaceIndex(handles)

  const positions = new Float32Array(vertCount * 3)
  const geometry = new THREE.BufferGeometry()
  const positionAttribute = new THREE.BufferAttribute(positions, 3)
  geometry.setAttribute('position', positionAttribute)
  geometry.setIndex(indices)
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 2)

  const updatePositions = () => {
    handles.forEach((face, h) => {
      let o = handleOffsets[h]! * 3
      for (const vid of face) {
        const p = verts[vid]!.p
        positions[o++] = p[0]
        positions[o++] = p[1]
        positions[o++] = p[2]
      }
    })
    positionAttribute.needsUpdate = true
  }
  updatePositions()

  const { facesMesh, outline, object } = createOverlay(geometry)
  const outlineAttribute = outline.geometry.getAttribute('position') as THREE.BufferAttribute

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const dragPlane = new THREE.Plane()
  const planeNormal = new THREE.Vector3()
  const dragStart = new THREE.Vector3()
  const dragPoint = new THREE.Vector3()
  let hovered = -1
  let drag: FaceDrag | null = null

  const setOutline = (h: number) => {
    if (h < 0) {
      outline.visible = false
      return
    }
    const face = handles[h]!
    face.forEach((vid, i) => {
      const p = verts[vid]!.p
      outlineAttribute.setXYZ(i, p[0], p[1], p[2])
    })
    outlineAttribute.needsUpdate = true
    outline.geometry.setDrawRange(0, face.length)
    outline.visible = true
  }

  const castFromEvent = (e: PointerEvent) => {
    const r = domElement.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
  }

  const pickHandle = () => {
    const hit = raycaster.intersectObject(facesMesh, false)[0]
    return hit ? { hit, handle: triHandle[hit.faceIndex ?? 0]! } : null
  }

  const onPointerDown = (e: PointerEvent) => {
    if (!object.visible || e.button !== 0 || e.target !== domElement) return
    castFromEvent(e)
    const picked = pickHandle()
    if (!picked) return
    e.stopPropagation() // keep OrbitControls from starting an orbit
    const face = handles[picked.handle]!
    drag = { handle: picked.handle, vids: face, orig: face.map((vid) => [...verts[vid]!.p] as Vec3) }
    dragStart.copy(picked.hit.point)
    dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(planeNormal), dragStart)
    domElement.setPointerCapture(e.pointerId)
    domElement.style.cursor = 'grabbing'
    setOutline(picked.handle)
    requestRender()
  }

  const dragFace = (e: PointerEvent, faceDrag: FaceDrag) => {
    castFromEvent(e)
    if (!raycaster.ray.intersectPlane(dragPlane, dragPoint)) return
    faceDrag.vids.forEach((vid, i) => {
      const p = verts[vid]!.p
      const orig = faceDrag.orig[i]!
      p[0] = orig[0] + dragPoint.x - dragStart.x
      p[1] = orig[1] + dragPoint.y - dragStart.y
      p[2] = orig[2] + dragPoint.z - dragStart.z
    })
    updatePositions()
    setOutline(faceDrag.handle)
    onEdit?.()
    requestRender()
  }

  const hoverFace = (e: PointerEvent) => {
    if (e.target !== domElement) return
    castFromEvent(e)
    const h = pickHandle()?.handle ?? -1
    if (h === hovered) return
    hovered = h
    setOutline(h)
    domElement.style.cursor = h >= 0 ? 'grab' : ''
    requestRender()
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!object.visible) return
    if (drag) dragFace(e, drag)
    else hoverFace(e)
  }

  const onPointerUp = (e: PointerEvent) => {
    if (!drag) return
    drag = null
    domElement.style.cursor = hovered >= 0 ? 'grab' : ''
    if (domElement.hasPointerCapture(e.pointerId)) domElement.releasePointerCapture(e.pointerId)
  }

  window.addEventListener('pointerdown', onPointerDown, true)
  window.addEventListener('pointermove', onPointerMove, true)
  window.addEventListener('pointerup', onPointerUp, true)
  window.addEventListener('pointercancel', onPointerUp, true)

  const setEnabled = (on: boolean) => {
    object.visible = on
    if (!on) {
      hovered = -1
      drag = null
      outline.visible = false
      domElement.style.cursor = ''
    }
    requestRender()
  }

  // Removes the window-level pointer listeners and frees GPU resources.
  // Must be called when the editor is replaced (e.g. on a hairmesh rebuild),
  // or each rebuild leaks a full set of capture-phase listeners.
  const dispose = () => {
    window.removeEventListener('pointerdown', onPointerDown, true)
    window.removeEventListener('pointermove', onPointerMove, true)
    window.removeEventListener('pointerup', onPointerUp, true)
    window.removeEventListener('pointercancel', onPointerUp, true)
    geometry.dispose()
    facesMesh.material.dispose()
    outline.geometry.dispose()
    outline.material.dispose()
    domElement.style.cursor = ''
  }

  return { object, setEnabled, updatePositions, dispose }
}
