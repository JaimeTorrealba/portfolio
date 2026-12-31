<script setup lang="ts">
// Moss grows on any model, floating in the air, on the side turned away from the one
// directional light and in the shadows it casts. Like the snow demo, the moss is a real body
// — blobs scattered over every face that can hold moss, melted into one mesh on the GPU —
// with fuzz shells for the stems, spore stalks on mature cushions, and a film and damp band
// painted on the model around it. Nothing is rebuilt while nothing changes. The view
// supplies only the canvas, camera and controls; everything else is here.
import { useLoop, useTresContext } from '@tresjs/core'
import type { Object3D } from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { onUnmounted } from 'vue'
import { useTweakpane } from '@/composables/demos/useTweakpane'
import {
  createModelLoader,
  createTorusModel,
  listenForDroppedModels,
  pickModelFile
} from '../snow/model-loading'
import { addLookControls } from './look-pane'
import { mossModel } from './model-mossing'
import { createMossBuild } from './moss-build'
import { createMossLighting } from './moss-lighting'
import { createMossLook } from './moss-look'
import { createBodyMaterial, createShellMaterial } from './moss-materials'
import { addGrowthControls } from './moss-pane'
import { createMossSettings } from './moss-settings'
import { createMossStage } from './moss-stage'
import { createStalkGeometry, createStalkMesh } from './moss-stalk-mesh'
import { addLightingControls, addModelControls, type SceneControlsOptions } from './scene-pane'

// Node materials, compute and KTX2 all need the live backend. The top-level await is what
// makes the <Suspense> wrapper in the view meaningful.
const { renderer, scene } = useTresContext()
const rendererInstance = renderer.instance
if (!(rendererInstance instanceof WebGPURenderer)) {
  throw new Error('The moss demo needs a WebGPURenderer.')
}
await rendererInstance.init()

// The build sums blobs with storage-buffer atomics, which only the WebGPU backend has; the
// WebGL 2 fallback can't run it.
const hasWebGPU = (rendererInstance.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend === true

const lighting = createMossLighting()
const settings = createMossSettings()
const look = createMossLook()
const stalkGeometry = createStalkGeometry()
const build = createMossBuild(settings, lighting.toLight, stalkGeometry.index?.count ?? 0)

const bodyMaterial = createBodyMaterial(look)
const shellMaterial = createShellMaterial(look, settings)
const stalks = createStalkMesh(stalkGeometry, build.stalks, look)

// Without WebGPU there is no moss to mark the model with, nor to draw.
const markModel = (model: Object3D) => {
  if (!hasWebGPU) return
  const { grid, lightMap } = build
  mossModel(model, rendererInstance, { settings, grid, lightMap, toLight: lighting.toLight, look })
}
const stage = createMossStage({ bodyMaterial, shellMaterial, stalks }, build, markModel)
stage.setVisibility({ moss: hasWebGPU, fuzz: true, stalks: true })
const models = createModelLoader(rendererInstance)

const { onBeforeRender } = useLoop()
onBeforeRender(() => {
  if (hasWebGPU) build.update(rendererInstance, scene.value)
})

const status = { model: hasWebGPU ? '' : 'needs a WebGPU browser' }

const showModel = (model: Object3D, name: string) => {
  stage.showModel(model)
  if (hasWebGPU) status.model = name
  lighting.placeLight(stage.bounds)
}

const showTorus = () => showModel(createTorusModel(), 'torus')
showTorus()

const showModelFile = async (file: File) => {
  status.model = `loading ${file.name}…`
  try {
    showModel(await models.loadModelFromFile(file), file.name)
  } catch (error) {
    status.model = `could not read ${file.name}`
    console.error(error)
  }
}

const pickAndShowModel = async () => {
  const file = await pickModelFile()
  if (file) await showModelFile(file)
}

const stopListeningForDrops = listenForDroppedModels(showModelFile)

const pane = useTweakpane('Moss', { alwaysVisible: true })
const sceneOptions: SceneControlsOptions = {
  stage,
  lighting,
  renderer: rendererInstance,
  status,
  onPickModel: pickAndShowModel,
  onShowTorus: showTorus,
  onLightMove: build.markLightChanged
}
addModelControls(pane, sceneOptions)
addLightingControls(pane, sceneOptions)
addGrowthControls(pane, settings, build.markMossChanged)
addLookControls(pane, look)

onUnmounted(() => {
  stopListeningForDrops()
  stage.dispose()
  build.dispose()
  bodyMaterial.dispose()
  shellMaterial.dispose()
  stalks.material.dispose()
  stalkGeometry.dispose()
  lighting.dispose()
  models.dispose()
})
</script>

<template>
  <primitive :object="stage.root" />
  <primitive :object="lighting.light" />
  <primitive :object="lighting.light.target" />
  <primitive :object="lighting.fill" />
  <primitive :object="lighting.arrow" />
</template>
