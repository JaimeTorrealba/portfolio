// The static part of the demo: renderer, camera and controls, the two shadow maps, the
// shared uniforms, the head and the overlay scenes. Everything derived from the hairmesh
// source is added on top of it by HairMeshScene.ts.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import Stats from 'three/addons/libs/stats.module.js'
import { buildLightGeometry } from './HairGeometry'
import { createStyleUniforms, type HairMeshParams } from './HairMeshParams'
import { lightWorldDir, matrixLight, matrixMVPLight } from './LightRig'
import { createHairLUTUniforms, createHeadTextureUniform, loadHairMaterial } from './MaterialTextures'
import { fsLight, vsLight } from './shaders/MiscShaders'
import { fsObj, fsShadow, vsObj } from './shaders/ObjShaders'

export const RESOLUTION = 1024 // hair width reference + shadow map size

const makeDepthRenderTarget = ({ compare }: { compare: boolean }) => {
  const depthTexture = new THREE.DepthTexture(RESOLUTION, RESOLUTION)
  depthTexture.format = THREE.DepthFormat
  depthTexture.type = THREE.UnsignedIntType
  if (compare) {
    // sampled as sampler2DShadow (original: COMPARE_REF_TO_TEXTURE)
    depthTexture.compareFunction = THREE.LessEqualCompare
    depthTexture.magFilter = THREE.LinearFilter
  }
  return new THREE.WebGLRenderTarget(RESOLUTION, RESOLUTION, { depthTexture })
}

// matches the original initial view: objRot=2.5, camTilt=-0.1, camDist=2.5
// (camera world rotation = Ry(objRot)·Rx(camTilt), see original MatrixMV)
const createCamera = () => {
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
  const objRot = 2.5
  const camTilt = -0.1
  const camDist = 2.5
  camera.position.set(
    Math.sin(objRot) * Math.cos(camTilt) * camDist,
    -Math.sin(camTilt) * camDist,
    Math.cos(objRot) * Math.cos(camTilt) * camDist
  )
  return camera
}

const createRenderer = (container: HTMLElement) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)
  return renderer
}

const createSharedUniforms = (objShadowRT: THREE.WebGLRenderTarget, hairShadowRT: THREE.WebGLRenderTarget) => ({
  mainMVP: { value: new THREE.Matrix4() },
  mainMV: { value: new THREE.Matrix4() },
  lightMVP: { value: new THREE.Matrix4() }, // shadow-pass mvp AND mv
  mLight: { value: new THREE.Matrix3() },
  lightDir: { value: new THREE.Vector3() }, // view space
  hairDensity: { value: 10000 },
  shadowSamplers: {
    objShadMap: { value: objShadowRT.depthTexture },
    hairShadMap: { value: hairShadowRT.depthTexture }
  },
  // texture values are (re)assigned by the hair scene; the uniform objects
  // themselves stay stable so materials can share them across rebuilds
  hairTextures: {
    tex_hairmesh: { value: null as THREE.Texture | null },
    tex_uv: { value: null as THREE.Texture | null },
    tex_uw: { value: null as THREE.Texture | null },
    tex_v: { value: null as THREE.Texture | null },
    tex_noise: { value: null as THREE.Texture | null },
    tex_clump: { value: null as THREE.Texture | null }
  },
  style: createStyleUniforms()
})

export type SharedUniforms = ReturnType<typeof createSharedUniforms>

const createHeadMeshes = (uniforms: SharedUniforms, headTexture: { value: THREE.Texture }) => {
  const { mainMVP, mainMV, mLight, lightDir, hairDensity, lightMVP, shadowSamplers } = uniforms
  const headMaterial = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: vsObj,
    fragmentShader: fsObj,
    uniforms: { mvp: mainMVP, mv: mainMV, mLight, lightDir, tex_obj: headTexture, hairDensity, ...shadowSamplers },
    side: THREE.DoubleSide
  })
  const headShadowMaterial = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: vsObj,
    fragmentShader: fsShadow,
    uniforms: { mvp: lightMVP, mv: lightMVP, mLight },
    side: THREE.DoubleSide
  })
  const headMesh = new THREE.Mesh(new THREE.BufferGeometry(), headMaterial)
  headMesh.frustumCulled = false
  const headShadowMesh = new THREE.Mesh(headMesh.geometry, headShadowMaterial)
  headShadowMesh.frustumCulled = false
  return { headMesh, headShadowMesh }
}

const createLightLines = ({ mainMVP, mLight }: SharedUniforms) => {
  const lightLines = new THREE.LineSegments(
    buildLightGeometry(),
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: vsLight,
      fragmentShader: fsLight,
      uniforms: { mvp: mainMVP, mLight },
      transparent: true
    })
  )
  lightLines.frustumCulled = false
  return lightLines
}

export const createHairMeshStage = (container: HTMLElement, params: HairMeshParams, requestRender: () => void) => {
  const renderer = createRenderer(container)
  const stats = new Stats()
  container.appendChild(stats.dom)
  const camera = createCamera()
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 0, 0)
  controls.update()
  controls.addEventListener('change', requestRender)
  const dummyCamera = new THREE.Camera() // shadow/offscreen passes use custom mvp uniforms

  const objShadowRT = makeDepthRenderTarget({ compare: true })
  const hairShadowRT = makeDepthRenderTarget({ compare: false })
  const uniforms = createSharedUniforms(objShadowRT, hairShadowRT)
  const lutUniforms = createHairLUTUniforms()
  loadHairMaterial(params.hairColor, lutUniforms, requestRender)
  const headTexUniform = createHeadTextureUniform(requestRender)
  const { headMesh, headShadowMesh } = createHeadMeshes(uniforms, headTexUniform)

  // static roots; hairmesh-derived objects are added by the hair scene
  const mainScene = new THREE.Scene()
  mainScene.add(headMesh)
  // ground reference; model is normalized to a 2-unit box shifted down 0.2
  const grid = new THREE.GridHelper(4, 20, 0x888888, 0x444444)
  grid.position.y = -1.2
  mainScene.add(grid)
  const lightLines = createLightLines(uniforms)
  mainScene.add(lightLines)
  const objShadowScene = new THREE.Scene()
  objShadowScene.add(headShadowMesh)
  const hairShadowScene = new THREE.Scene()

  const worldLightDir = new THREE.Vector3()
  const render = () => {
    stats.update()
    const { rotation, tilt } = params.light
    matrixMVPLight(rotation, tilt, uniforms.lightMVP.value)
    matrixLight(rotation, tilt, uniforms.mLight.value)
    lightWorldDir(rotation, tilt, worldLightDir)

    camera.updateMatrixWorld()
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
    uniforms.mainMV.value.copy(camera.matrixWorldInverse)
    uniforms.mainMVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    uniforms.lightDir.value.copy(worldLightDir).transformDirection(camera.matrixWorldInverse)

    renderer.setRenderTarget(objShadowRT)
    renderer.render(objShadowScene, dummyCamera)
    renderer.setRenderTarget(hairShadowRT)
    renderer.render(hairShadowScene, dummyCamera)
    renderer.setRenderTarget(null)
    renderer.render(mainScene, camera)
  }

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  }

  const dispose = () => {
    controls.dispose()
    headMesh.material.dispose()
    headShadowMesh.material.dispose()
    lightLines.geometry.dispose()
    lightLines.material.dispose()
    grid.geometry.dispose()
    grid.material.dispose()
    objShadowRT.dispose()
    hairShadowRT.dispose()
    for (const uniform of Object.values(lutUniforms)) uniform.value.dispose()
    headTexUniform.value.dispose()
    renderer.dispose()
    renderer.domElement.remove()
    stats.dom.remove()
  }

  return {
    renderer,
    camera,
    controls,
    uniforms,
    lutUniforms,
    headTexUniform,
    headMesh,
    headShadowMesh,
    lightLines,
    mainScene,
    hairShadowScene,
    render,
    resize,
    dispose
  }
}

export type HairMeshStage = ReturnType<typeof createHairMeshStage>
