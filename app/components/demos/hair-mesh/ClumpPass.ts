// Clump-center texture generation, ported from the original demo's
// ResizeClumpTexture / UpdateClumpTexture / RenderClumpTexture.
// Pass 1 rasterizes each bundle's scalp patch into scalp-UV space, writing the
// encoded hair-mesh st coordinates of the "clump center" strands. Pass 2
// extends (dilates) the result into empty texels.
import * as THREE from 'three'
import { buildFullscreenQuadGeometry, buildGridGeometry } from './HairGeometry'
import type { Vec2 } from './HairMeshTypes'
import { fsClump, fsClumpExt, vsClump, vsTex } from './shaders/ClumpShaders'

interface ClumpPassOptions {
  renderer: THREE.WebGLRenderer
  texUV: THREE.Texture
  texNoise: THREE.Texture
  bundleLayout: Vec2[]
}

export interface ClumpStyle {
  clumpNoise: number
  clumpFreq: number
}

const INITIAL_RES = 32

const RT_OPTIONS: THREE.RenderTargetOptions = {
  format: THREE.RGBAFormat,
  type: THREE.UnsignedByteType,
  minFilter: THREE.NearestFilter,
  magFilter: THREE.NearestFilter,
  wrapS: THREE.ClampToEdgeWrapping,
  wrapT: THREE.ClampToEdgeWrapping,
  depthBuffer: false,
  generateMipmaps: false
}

// Shared settings of both passes' screen-space materials.
const PASS_MATERIAL = {
  glslVersion: THREE.GLSL3,
  side: THREE.DoubleSide,
  depthTest: false,
  depthWrite: false
} as const

type PassMesh = THREE.Mesh<THREE.BufferGeometry, THREE.RawShaderMaterial>

export const createClumpPass = ({ renderer, texUV, texNoise, bundleLayout }: ClumpPassOptions) => {
  let res = INITIAL_RES
  const clumpRT = new THREE.WebGLRenderTarget(res, res, RT_OPTIONS)
  const clumpExtRT = new THREE.WebGLRenderTarget(res, res, RT_OPTIONS)
  const camera = new THREE.Camera()

  // shared uniforms across all bundle patches
  const clumpFreq = { value: 1 }
  const noiseScale = { value: 1 / res }

  const clumpScene = new THREE.Scene()
  const gridGeometry = buildGridGeometry(32)
  for (const [x, y] of bundleLayout) {
    const material = new THREE.RawShaderMaterial({
      ...PASS_MATERIAL,
      vertexShader: vsClump,
      fragmentShader: fsClump,
      uniforms: {
        tex_uv: { value: texUV },
        tex_noise: { value: texNoise },
        st: { value: new THREE.Vector2(x + 0.5, y + 0.5) },
        clumpFreq,
        noiseScale
      }
    })
    const mesh = new THREE.Mesh(gridGeometry, material)
    mesh.frustumCulled = false
    clumpScene.add(mesh)
  }

  const extScene = new THREE.Scene()
  const extMaterial = new THREE.RawShaderMaterial({
    ...PASS_MATERIAL,
    vertexShader: vsTex,
    fragmentShader: fsClumpExt,
    uniforms: { tex_clump: { value: clumpRT.texture } }
  })
  const quad = new THREE.Mesh(buildFullscreenQuadGeometry(), extMaterial)
  quad.frustumCulled = false
  extScene.add(quad)

  const resize = (nextRes: number) => {
    res = nextRes
    clumpRT.setSize(res, res)
    clumpExtRT.setSize(res, res)
  }

  // Frees all GPU resources; the pass must not be used afterwards.
  // Needed because the pass is rebuilt whenever the hairmesh source changes.
  const dispose = () => {
    clumpRT.dispose()
    clumpExtRT.dispose()
    gridGeometry.dispose()
    for (const scene of [clumpScene, extScene]) {
      for (const child of scene.children) (child as PassMesh).material.dispose()
    }
    quad.geometry.dispose()
  }

  // clumpNoise scales the scalp-UV jitter; the shader needs it pre-divided
  // by the texture resolution (original: noiseScale = clumpNoise / clumpRes).
  const render = (style: ClumpStyle) => {
    clumpFreq.value = style.clumpFreq
    noiseScale.value = style.clumpNoise / res

    const prevTarget = renderer.getRenderTarget()
    const prevClearColor = new THREE.Color()
    renderer.getClearColor(prevClearColor)
    const prevClearAlpha = renderer.getClearAlpha()

    renderer.setClearColor(0x000000, 0)
    renderer.setRenderTarget(clumpRT)
    renderer.render(clumpScene, camera)
    renderer.setRenderTarget(clumpExtRT)
    renderer.render(extScene, camera)

    renderer.setRenderTarget(prevTarget)
    renderer.setClearColor(prevClearColor, prevClearAlpha)
  }

  // The texture the hair shader should sample as tex_clump.
  return { texture: clumpExtRT.texture, resize, dispose, render }
}

export type ClumpPass = ReturnType<typeof createClumpPass>
