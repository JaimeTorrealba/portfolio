import type { Color } from 'three'
import type { FolderApi } from 'tweakpane'
import type { MossLook } from './moss-look'
import type { SliderSpec } from './moss-pane'

type ColorKey = {
  [Key in keyof MossLook]: MossLook[Key]['value'] extends Color ? Key : never
}[keyof MossLook]
type NumberKey = Exclude<keyof MossLook, ColorKey>

const colors: [ColorKey, string][] = [
  ['tipColor', 'growing tips'],
  ['rootColor', 'old stems'],
  ['filmColor', 'film on the model'],
  ['translucencyColor', 'light-through colour'],
  ['stalkColor', 'spore stalks'],
  ['capsuleColor', 'spore capsules']
]

const sliders: [NumberKey, SliderSpec][] = [
  ['fuzzHeight', { label: 'fuzz height (m)', min: 0.002, max: 0.04, step: 0.001 }],
  ['stemMillimetres', { label: 'stem spacing (mm)', min: 1, max: 8, step: 0.1 }],
  ['roughness', { label: 'roughness', min: 0.2, max: 1, step: 0.01 }],
  ['translucency', { label: 'light through leaves', min: 0, max: 4, step: 0.05 }],
  ['stalkHeight', { label: 'spore stalk height (m)', min: 0.005, max: 0.06, step: 0.001 }]
]

// Tweakpane hands colours back as hex strings; the uniforms hold linear-space Colors.
const bindColor = (folder: FolderApi, target: { value: Color }, label: string) => {
  const params = { hex: `#${target.value.getHexString()}` }
  folder
    .addBinding(params, 'hex', { label, view: 'color' })
    .on('change', (event) => target.value.set(event.value))
}

/** What the moss looks like up close. Shading only — these never rebuild the body. */
export const addLookControls = (folder: FolderApi, look: MossLook) => {
  const folderLook = folder.addFolder({ title: 'Moss look', expanded: false })
  for (const [key, spec] of sliders) folderLook.addBinding(look[key], 'value', spec)
  for (const [key, label] of colors) bindColor(folderLook, look[key], label)
}
