import type { MagicCard } from './card-face.vue'

// The cards on the Magic Card page, in order. Plain data with no scene imports, so the page
// can read the scene count for its loading screen without loading the scenes on the server
// (MagicCardStage.vue maps each `scene` key to its component).

const wallOfMist: MagicCard = {
  name: 'Wall of Mist',
  cost: ['1', 'u'],
  typeLine: 'Creature — Wall',
  setCode: 'grn',
  rarity: 'common',
  rules: ['Defender'],
  flavor:
    'Fog haunts the streets, rendering the familiar as otherworldly, changing neighbors into shadows, and muffling cries for help.',
  power: '0',
  toughness: '5',
  collectorNumber: '058/259',
  rarityLetter: 'C',
  setLabel: 'GRN',
  language: 'EN',
  artist: 'Tianhua X',
  copyright: '™ & © 2018 Wizards of the Coast'
}

// A basic land, so no rules text: the old frame prints its mana symbol in the text box.
const forest: MagicCard = {
  name: 'Forest',
  cost: [],
  typeLine: 'Land',
  setCode: 'inv',
  rarity: 'common',
  rules: [],
  watermark: 'g',
  collectorNumber: '347/350',
  rarityLetter: 'C',
  setLabel: 'INV',
  language: 'EN',
  artist: 'John Avon',
  copyright: '©1993–2000 Wizards of the Coast, Inc.'
}

const dragonAvaro: MagicCard = {
  name: 'Dragón avaro',
  cost: ['4', 'r'],
  color: 'red',
  typeLine: 'Criatura — Dragón',
  setCode: 'm20',
  rarity: 'uncommon',
  rules: [
    'Vuela.',
    'Cuando el Dragón avaro entre al campo de batalla, crea dos fichas de Tesoro. (Son artefactos con “{tap}, sacrificar este artefacto: Agrega un maná de cualquier color”.)'
  ],
  rulesSize: 4.1,
  flavor: '“Seguro que no se dará cuenta si le robo un poqui…”.\n—Theria la Sagaz, últimas palabras',
  power: '3',
  toughness: '3',
  collectorNumber: '153/280',
  rarityLetter: 'U',
  setLabel: 'M20',
  language: 'SP',
  artist: 'Johan Grenier',
  copyright: '™ & © 2019 Wizards of the Coast'
}

// Each card brings its own face, scene and the camera pose that frames it. CameraParallax
// reads its rest pose off position and rotation, so the pose is written as a rotation, not
// a look-at.
export interface CameraPose {
  position: [number, number, number]
  rotationX: number
  fov: number
  // Overrides for CameraParallax's swing; left out, it keeps its defaults.
  parallax?: { maxYaw?: number; maxPitch?: number; maxShift?: number }
}
// fov 50 is the PerspectiveCamera default the Wall of Mist was framed with.
const wallOfMistCamera: CameraPose = { position: [0.2, 1.7, 8.1], rotationX: 0.1, fov: 50 }
const forestCamera: CameraPose = {
  // Level with the trees, tipped up to look at (0, 5, 0), straight at the sun behind them.
  position: [0, 4, 14],
  rotationX: Math.atan2(1, 14),
  fov: 40,
  // The forest is far bigger than the Wall of Mist set, so the default swing barely moves
  // the view; this one steps and turns wide enough to slide the trunks past each other.
  parallax: { maxYaw: 0.15, maxPitch: 0.09, maxShift: 1.5 }
}
// Level with the dragon. Only the position really counts: the scene turns the camera onto the
// dragon every frame, so rotationX is just the rest pose CameraParallax starts from.
const dragonAvaroCamera: CameraPose = { position: [0, 0.5, 5], rotationX: 0, fov: 50 }

export type MagicCardSceneKey = 'forest-godrays' | 'wall-of-mist' | 'dragon-avaro'

// A card with no scene yet shows a black art window.
export interface MagicCardEntry {
  id: string
  card: MagicCard
  frame: 'modern' | 'classic'
  scene?: MagicCardSceneKey
  camera?: CameraPose
}

export const MAGIC_CARD_ENTRIES: MagicCardEntry[] = [
  { id: 'first', card: forest, frame: 'classic', scene: 'forest-godrays', camera: forestCamera },
  { id: 'second', card: wallOfMist, frame: 'modern', scene: 'wall-of-mist', camera: wallOfMistCamera },
  { id: 'third', card: dragonAvaro, frame: 'modern', scene: 'dragon-avaro', camera: dragonAvaroCamera }
]

export const MAGIC_CARD_SCENE_COUNT = MAGIC_CARD_ENTRIES.filter((entry) => entry.scene).length
