// Everything derived from one hairmesh source: textures, per-bundle draw objects, the
// hair-mesh overlays, the clump pass and the editor. Built from scene data and torn down
// whole on a preset switch.
import * as THREE from 'three'
import { createClumpPass } from './ClumpPass'
import { buildHairInstanceGeometry, buildHairmeshCurveGeometry, buildHairmeshLineGeometry } from './HairGeometry'
import { createHairMeshEditor } from './HairMeshEditor'
import type { HairMeshParams } from './HairMeshParams'
import { RESOLUTION, type HairMeshStage } from './HairMeshStage'
import type { SceneData } from './HairMeshTypes'
import { fsHair, fsHairShadow, vsHairLine, vsHairTri } from './shaders/HairShaders'
import { fsHairmesh, vsHairmeshC, vsHairmeshL } from './shaders/MiscShaders'

const NUM_HAIRMESH_CURVE_VERTS = 32

type StUniform = { value: THREE.Vector2 }
type HairObject = THREE.Line<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial> | THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>

interface HairObjects {
  lineMain: HairObject[]
  lineShadow: HairObject[]
  triMain: HairObject[]
  triShadow: HairObject[]
}

const makeHairMaterial = (stage: HairMeshStage, vertexShader: string, fragmentShader: string, st: StUniform, shadowPass: boolean) => {
  const { hairTextures, style, lightMVP, mLight, shadowSamplers, hairDensity, mainMVP, mainMV, lightDir } = stage.uniforms
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader,
    fragmentShader,
    uniforms: shadowPass
      ? { ...hairTextures, ...style, mvp: lightMVP, mv: lightMVP, mLight, st }
      : { ...hairTextures, ...style, ...stage.lutUniforms, ...shadowSamplers, hairDensity, mvp: mainMVP, mv: mainMV, mLight, lightDir, st },
    side: THREE.DoubleSide
  })
}

const makeOverlayMaterial = (stage: HairMeshStage, vertexShader: string) =>
  new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader,
    fragmentShader: fsHairmesh,
    uniforms: { mvp: stage.uniforms.mainMVP, tex_hairmesh: stage.uniforms.hairTextures.tex_hairmesh }
  })

const buildOverlays = (stage: HairMeshStage, data: SceneData) => {
  const curveGeometry = buildHairmeshCurveGeometry({ numCurveVerts: NUM_HAIRMESH_CURVE_VERTS, w2t: data.w2t })
  curveGeometry.instanceCount = data.texWidth * data.texHeight
  const hairmeshCurves = new THREE.Line(curveGeometry, makeOverlayMaterial(stage, vsHairmeshC))
  hairmeshCurves.frustumCulled = false

  const lineGeometry = buildHairmeshLineGeometry({ bundleLayout: data.bundleLayout, texWidth: data.texWidth, texHeight: data.texHeight })
  lineGeometry.instanceCount = Math.floor((data.texDepth - 1) / 3) + 1
  const hairmeshLines = new THREE.LineSegments(lineGeometry, makeOverlayMaterial(stage, vsHairmeshL))
  hairmeshLines.frustumCulled = false
  return { hairmeshCurves, hairmeshLines }
}

export const createHairScene = (stage: HairMeshStage, params: HairMeshParams, data: SceneData, requestRender: () => void) => {
  const { uniforms, mainScene, hairShadowScene } = stage
  const clumpPass = createClumpPass({ renderer: stage.renderer, texUV: data.texUV, texNoise: data.texNoise, bundleLayout: data.bundleLayout })
  clumpPass.resize(Math.round(params.clump.res))

  uniforms.hairTextures.tex_hairmesh.value = data.texHairmesh
  uniforms.hairTextures.tex_uv.value = data.texUV
  uniforms.hairTextures.tex_uw.value = data.texUW
  uniforms.hairTextures.tex_v.value = data.texV
  uniforms.hairTextures.tex_noise.value = data.texNoise
  uniforms.hairTextures.tex_clump.value = clumpPass.texture

  stage.headMesh.geometry = data.headGeometry
  stage.headShadowMesh.geometry = data.headGeometry

  const numBundles = data.bundleLayout.length
  const buildGeometries = () => {
    const common = { numHairVerts: params.advanced.hairSegs, resolution: RESOLUTION, w2t: data.w2t, maxLevel: data.maxLevel }
    const line = buildHairInstanceGeometry({ ...common, renderMode: 0, hairWidth: 0 })
    const tri = buildHairInstanceGeometry({ ...common, renderMode: 1, hairWidth: params.advanced.hairWidth })
    const instances = Math.floor(params.advanced.hairCount / numBundles)
    line.instanceCount = instances
    tri.instanceCount = instances
    return { line, tri }
  }

  // hair: one object per bundle, like the original per-bundle draw loop
  let hairGeometries = buildGeometries()
  const hairObjects: HairObjects = { lineMain: [], lineShadow: [], triMain: [], triShadow: [] }
  for (const [x, y] of data.bundleLayout) {
    const st: StUniform = { value: new THREE.Vector2(x + 0.5, y + 0.5) }
    hairObjects.lineMain.push(new THREE.Line(hairGeometries.line, makeHairMaterial(stage, vsHairLine, fsHair, st, false)))
    hairObjects.lineShadow.push(new THREE.Line(hairGeometries.line, makeHairMaterial(stage, vsHairLine, fsHairShadow, st, true)))
    hairObjects.triMain.push(new THREE.Mesh(hairGeometries.tri, makeHairMaterial(stage, vsHairTri, fsHair, st, false)))
    hairObjects.triShadow.push(new THREE.Mesh(hairGeometries.tri, makeHairMaterial(stage, vsHairTri, fsHairShadow, st, true)))
  }
  Object.values(hairObjects).flat().forEach((hairObject) => {
    hairObject.frustumCulled = false
  })
  mainScene.add(...hairObjects.lineMain, ...hairObjects.triMain)
  hairShadowScene.add(...hairObjects.lineShadow, ...hairObjects.triShadow)

  const { hairmeshCurves, hairmeshLines } = buildOverlays(stage, data)
  mainScene.add(hairmeshCurves, hairmeshLines)

  // drag-to-edit overlay for the hair-mesh guide cage (enabled from the UI)
  const editor = createHairMeshEditor({
    sceneData: data,
    camera: stage.camera,
    domElement: stage.renderer.domElement,
    requestRender,
    onEdit: () => data.rebake() // live rebake while dragging
  })
  mainScene.add(editor.object)
  editor.setEnabled(params.edit.enabled)

  const updateVisibility = () => {
    const isLines = params.advanced.renderMode === 0
    hairObjects.lineMain.concat(hairObjects.lineShadow).forEach((lineObject) => {
      lineObject.visible = params.showHair && isLines
    })
    hairObjects.triMain.concat(hairObjects.triShadow).forEach((triObject) => {
      triObject.visible = params.showHair && !isLines
    })
    hairmeshCurves.visible = params.showHairMesh
    hairmeshLines.visible = params.showHairMesh
  }

  const setHairCount = () => {
    const instances = Math.floor(params.advanced.hairCount / numBundles)
    hairGeometries.line.instanceCount = instances
    hairGeometries.tri.instanceCount = instances
  }

  const rebuildHair = () => {
    const old = hairGeometries
    hairGeometries = buildGeometries()
    hairObjects.lineMain.concat(hairObjects.lineShadow).forEach((lineObject) => {
      lineObject.geometry = hairGeometries.line
    })
    hairObjects.triMain.concat(hairObjects.triShadow).forEach((triObject) => {
      triObject.geometry = hairGeometries.tri
    })
    old.line.dispose()
    old.tri.dispose()
  }

  const redrawClump = () => clumpPass.render({ clumpNoise: params.clump.noise, clumpFreq: params.clump.freq })

  const resizeClump = () => clumpPass.resize(Math.round(params.clump.res))

  const dispose = () => {
    mainScene.remove(...hairObjects.lineMain, ...hairObjects.triMain, hairmeshCurves, hairmeshLines, editor.object)
    hairShadowScene.remove(...hairObjects.lineShadow, ...hairObjects.triShadow)
    Object.values(hairObjects).flat().forEach((hairObject) => hairObject.material.dispose())
    hairGeometries.line.dispose()
    hairGeometries.tri.dispose()
    hairmeshCurves.geometry.dispose()
    hairmeshCurves.material.dispose()
    hairmeshLines.geometry.dispose()
    hairmeshLines.material.dispose()
    editor.dispose()
    clumpPass.dispose()
    data.texHairmesh.dispose()
    data.texUV.dispose()
    data.texUW.dispose()
    data.texV.dispose()
    data.texNoise.dispose() // recreated by every buildSceneData call
    data.headGeometry.dispose()
  }

  return { sceneData: data, editor, updateVisibility, setHairCount, rebuildHair, redrawClump, resizeClump, dispose }
}

export type HairScene = ReturnType<typeof createHairScene>
