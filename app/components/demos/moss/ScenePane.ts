import type { FolderApi } from 'tweakpane'
import type { WebGPURenderer } from 'three/webgpu'
import type { MossLighting } from './MossLighting'
import type { MossStage, MossVisibility } from './MossStageSetup'

interface SceneControlsOptions {
  stage: MossStage
  lighting: MossLighting
  renderer: WebGPURenderer
  status: { model: string }
  onPickModel: () => void
  onShowTorus: () => void
  // The light decides where moss grows, so moving it rebuilds the moss.
  onLightMove: () => void
}

/**
 * Which model the moss grows on, and which parts of the moss are shown. The glTF picker
 * opens the system file dialog; a file dropped anywhere on the page works too.
 */
export const addModelControls = (folder: FolderApi, options: SceneControlsOptions) => {
  const { stage, status, onPickModel, onShowTorus } = options
  const model = folder.addFolder({ title: 'Model' })
  model
    .addButton({ label: 'glTF model', title: 'Choose a .glb / .gltf file…' })
    .on('click', onPickModel)
  model.addButton({ label: 'primitive', title: 'Back to the torus' }).on('click', onShowTorus)
  model.addBinding(status, 'model', { label: 'showing', readonly: true })

  const shown: MossVisibility = { moss: true, fuzz: true, stalks: true }
  const applyShown = () => stage.setVisibility(shown)
  model.addBinding(shown, 'moss', { label: 'show moss' }).on('change', applyShown)
  model.addBinding(shown, 'fuzz', { label: 'show fuzz' }).on('change', applyShown)
  model.addBinding(shown, 'stalks', { label: 'show spore stalks' }).on('change', applyShown)
}

/**
 * The directional light — the one light that decides where moss grows — plus the fill
 * light, which only lights it, and the camera's exposure.
 */
export const addLightingControls = (folder: FolderApi, options: SceneControlsOptions) => {
  const { lighting, renderer, onLightMove } = options
  const light = folder.addFolder({ title: 'Light' })

  const moveLight = () => {
    lighting.placeLight()
    onLightMove()
  }
  light
    .addBinding(lighting.angles, 'height', {
      label: 'light height (°)',
      min: -89,
      max: 89,
      step: 1
    })
    .on('change', moveLight)
  light
    .addBinding(lighting.angles, 'direction', {
      label: 'light direction (°)',
      min: 0,
      max: 360,
      step: 1
    })
    .on('change', moveLight)
  light.addBinding(lighting.light, 'intensity', {
    label: 'light strength',
    min: 0,
    max: 10,
    step: 0.1
  })

  const lightColor = { hex: `#${lighting.light.color.getHexString()}` }
  light
    .addBinding(lightColor, 'hex', { label: 'light colour', view: 'color' })
    .on('change', (event) => lighting.light.color.set(event.value))

  light.addBinding(lighting.arrow, 'visible', { label: 'show light direction' })
  light.addBinding(lighting.fill, 'intensity', {
    label: 'fill light (no effect on growth)',
    min: 0,
    max: 3,
    step: 0.05
  })
  light.addBinding(renderer, 'toneMappingExposure', {
    label: 'camera exposure',
    min: 0.2,
    max: 3,
    step: 0.05
  })
}

export type { SceneControlsOptions }
