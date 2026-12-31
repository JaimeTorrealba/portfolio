// Three.js replica of Cem Yuksel's "Hair Mesh Rendering Demo".
// Pass structure ported from the original RenderScene():
//   1. head -> depth map (light view, sampled as sampler2DShadow)
//   2. hair -> depth map (light view, sampled as sampler2D for the
//      density-based hair shadow model)
//   3. main pass: head, instanced hair (one draw per bundle), optional
//      hair-mesh wireframe and light-direction overlays
// Camera input is OrbitControls; the light direction is set from the UI.
//
// The hairmesh source is selectable at runtime: the original hand-authored
// head data, or a hairmesh generated from a primitive geometry
// (see HairMeshBuilder.ts). Everything derived from it lives in HairMeshScene.ts
// so it can be torn down and rebuilt on preset switches.
import { buildHairMeshFromGeometry, createPresetGeometry, extractHeadArrays, loadLeePerrySmithHeadArrays } from './HairMeshBuilder'
import { buildSceneData } from './HairMeshData'
import { createLightSpin } from './HairMeshLightSpin'
import { setupUI, type HairMeshPaneHandlers } from './HairMeshPane'
import { applyParamsToUniforms, createHairMeshParams, type MeshPreset } from './HairMeshParams'
import { createHairScene, type HairScene } from './HairMeshScene'
import { createHairMeshStage } from './HairMeshStage'
import type { SceneDataOptions } from './HairMeshTypes'
import { loadHairMaterial, loadHeadTexture } from './MaterialTextures'

const JULY_HEAD_TEXTURE = '/demos/assets/hair-mesh/models/july.jpg'
const LEE_PERRY_SMITH_TEXTURE = '/demos/assets/hair-mesh/models/LeePerrySmith/color.jpg'

declare global {
  interface Window {
    hairDemo?: unknown
  }
}

// The overrides buildSceneData needs for a preset; undefined means the original July data.
const loadPresetOverrides = async (presetName: MeshPreset): Promise<SceneDataOptions | undefined> => {
  // only the head display mesh changes; the hairmesh_* options are
  // left at their defaults, so the original guide cage is reused as-is
  if (presetName === 'leePerrySmith') return loadLeePerrySmithHeadArrays()
  const geometry = createPresetGeometry(presetName)
  if (!geometry) return undefined
  const overrides = { ...buildHairMeshFromGeometry(geometry), ...extractHeadArrays(geometry) }
  geometry.dispose() // only its CPU-side arrays are used
  return overrides
}

// Mounts the demo into `container` and returns { dispose } so the Vue view can
// tear it down on unmount (the standalone app ran once for the page lifetime).
export const createHairMeshDemo = (container: HTMLElement) => {
  let disposed = false
  let renderRequested = false
  const params = createHairMeshParams()

  // Render on demand, like the original.
  const requestRender = () => {
    if (renderRequested || disposed) return
    renderRequested = true
    requestAnimationFrame(() => {
      renderRequested = false
      stage.render()
    })
  }

  const stage = createHairMeshStage(container, params, requestRender)
  let hairScene: HairScene = createHairScene(stage, params, buildSceneData(), requestRender)

  const applyParams = () => applyParamsToUniforms(params, stage.uniforms.style, stage.uniforms.hairDensity)

  const updateVisibility = () => {
    stage.headMesh.visible = params.showModel
    stage.headShadowMesh.visible = params.showModel
    hairScene.updateVisibility()
    stage.lightLines.visible = params.showLightDir
    requestRender()
  }

  // Refreshes everything that follows from the params after a scene (re)build.
  const syncScene = () => {
    applyParams()
    updateVisibility()
    hairScene.redrawClump()
    requestRender()
  }

  // full pipeline rebuild for a new hairmesh source (bundle count, atlas
  // layout and all hairmesh-derived textures change, unlike rebuildHair)
  const rebuildScene = async (presetName: MeshPreset) => {
    const overrides = await loadPresetOverrides(presetName)
    if (disposed) return // view unmounted while the model was loading
    hairScene.dispose()
    hairScene = createHairScene(stage, params, buildSceneData(overrides), requestRender)
    // the head diffuse texture is UV-mapped for a specific mesh, so it has
    // to be swapped alongside the geometry it was authored for
    const headTexture = presetName === 'leePerrySmith' ? LEE_PERRY_SMITH_TEXTURE : JULY_HEAD_TEXTURE
    loadHeadTexture(headTexture, stage.headTexUniform, requestRender)
    // the head photo texture only makes sense on an actual head model
    params.showModel = presetName === 'head' || presetName === 'leePerrySmith'
    pane.refresh()
    syncScene()
  }

  const handlers: HairMeshPaneHandlers = {
    refresh: () => {
      applyParams()
      requestRender()
    },
    updateVisibility,
    clumpResize: () => {
      hairScene.resizeClump()
      hairScene.redrawClump()
      requestRender()
    },
    clumpRedraw: () => {
      applyParams()
      hairScene.redrawClump()
      requestRender()
    },
    setHairColor: (name) => loadHairMaterial(name, stage.lutUniforms, requestRender),
    setHairCount: () => {
      hairScene.setHairCount()
      requestRender()
    },
    toggleLightSpin: () => lightSpin.start(),
    toggleEdit: () => hairScene.editor.setEnabled(params.edit.enabled),
    rebuildHair: () => {
      hairScene.rebuildHair()
      requestRender()
    },
    rebuildScene
  }

  const pane = setupUI(params, handlers)
  const refreshPaneAndRender = () => {
    pane.refresh()
    requestRender()
  }
  const lightSpin = createLightSpin({ params, isDisposed: () => disposed, onSpin: refreshPaneAndRender })

  const onResize = () => {
    stage.resize()
    requestRender()
  }
  window.addEventListener('resize', onResize)

  // scripted access for testing/debugging
  window.hairDemo = {
    params,
    handlers,
    camera: stage.camera,
    controls: stage.controls,
    requestRender,
    get sceneData() {
      return hairScene.sceneData
    },
    get hairMeshEditor() {
      return hairScene.editor
    }
  }

  syncScene()
  lightSpin.start()

  // Teardown (stops the rAF loops via `disposed`, then frees GPU + DOM)
  const dispose = () => {
    disposed = true
    window.removeEventListener('resize', onResize)
    delete window.hairDemo
    pane.dispose()
    hairScene.dispose()
    stage.dispose()
  }

  return { dispose }
}

export type HairMeshDemo = ReturnType<typeof createHairMeshDemo>
