// The data behind one Magic card face (CardFace.vue for the modern frame,
// ClassicCardFace.vue for the old one). Every word printed on the card comes from here.
export interface MagicCard {
  name: string
  // mana-font keys, one per symbol: ['1', 'u'] renders {1}{U}.
  cost: string[]
  // Frame colour, blue when left out. Modern frame only.
  color?: 'blue' | 'red'
  typeLine: string
  // keyrune set key, e.g. 'grn' for Guilds of Ravnica.
  setCode: string
  rarity: 'common' | 'uncommon' | 'rare' | 'mythic'
  // One entry per rules paragraph. {key} prints a mana-font symbol inline, e.g. {tap};
  // (parenthesised) reminder text is set in italics.
  rules: string[]
  // Rules text size in cqw, for cards with more text than the default 4.8 fits.
  rulesSize?: number
  // A line break puts the attribution on its own line.
  flavor?: string
  // mana-font key printed large in an empty text box, as on basic lands. Old frame only.
  watermark?: string
  power?: string
  toughness?: string
  collectorNumber: string
  rarityLetter: string
  setLabel: string
  language: string
  artist: string
  copyright: string
}
