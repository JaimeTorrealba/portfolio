import type { FolderApi } from 'tweakpane'
import type { MossSettings } from './moss-settings'

/** One slider's label and range. A type alias, not an interface, so it fits tweakpane's
 * index-signature params. */
export type SliderSpec = {
  label: string
  min: number
  max: number
  step: number
}

type SettingKey = Exclude<keyof MossSettings, 'seed'>

const growthSliders: [SettingKey, SliderSpec][] = [
  ['thickness', { label: 'thickness (m)', min: 0.005, max: 0.12, step: 0.001 }],
  ['reach', { label: 'reaches round from the dark side (°)', min: 20, max: 180, step: 1 }],
  ['reachSoftness', { label: 'reach fade (°)', min: 1, max: 90, step: 1 }],
  ['shadowGrowth', { label: 'grows in cast shadows', min: 0, max: 1, step: 0.01 }],
  ['shadeSoftness', { label: 'soft shadow edge (m)', min: 0, max: 0.3, step: 0.005 }],
  ['patchiness', { label: 'bare patches', min: 0, max: 1, step: 0.01 }]
]

const cushionSliders: [SettingKey, SliderSpec][] = [
  ['cushionSize', { label: 'cushion size (m)', min: 0.03, max: 0.6, step: 0.01 }],
  ['cushionStrength', { label: 'cushion swell', min: 0, max: 1, step: 0.01 }],
  ['lumpiness', { label: 'lumpiness', min: 0, max: 0.8, step: 0.01 }]
]

const detailSliders: [SettingKey, SliderSpec][] = [
  ['fuzzLayers', { label: 'fuzz shells (quality)', min: 4, max: 40, step: 1 }],
  ['stalkDensity', { label: 'spore stalks per m²', min: 0, max: 2000, step: 10 }]
]

// Shading on the model only: these never rebuild the moss.
const modelSliders: [SettingKey, SliderSpec][] = [
  ['film', { label: 'green film around moss', min: 0, max: 1, step: 0.01 }],
  ['dampness', { label: 'damp band near moss', min: 0, max: 1, step: 0.01 }]
]

const bindAll = (
  folder: FolderApi,
  settings: MossSettings,
  sliders: [SettingKey, SliderSpec][],
  onChange?: () => void
) => {
  for (const [key, spec] of sliders) {
    const binding = folder.addBinding(settings[key], 'value', spec)
    if (onChange) binding.on('change', onChange)
  }
}

/**
 * Where the moss grows, how it is shaped, and what it does to the model. Each change to the
 * body re-runs the GPU build on the next frame, so the moss follows the slider while it is
 * dragged. Where it grows is always relative to the light — see the Light folder.
 */
export const addGrowthControls = (
  folder: FolderApi,
  settings: MossSettings,
  onMossChange: () => void
) => {
  const growth = folder.addFolder({ title: 'Growth' })
  bindAll(growth, settings, growthSliders, onMossChange)
  growth.addButton({ label: 'blob layout', title: 'Grow it again' }).on('click', () => {
    settings.seed.value++
    onMossChange()
  })

  const cushions = folder.addFolder({ title: 'Cushions' })
  bindAll(cushions, settings, cushionSliders, onMossChange)

  const detail = folder.addFolder({ title: 'Fuzz and spore stalks' })
  bindAll(detail, settings, detailSliders, onMossChange)

  const model = folder.addFolder({ title: 'Moss on the model' })
  bindAll(model, settings, modelSliders)
}
