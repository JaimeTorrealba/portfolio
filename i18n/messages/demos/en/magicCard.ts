// The Magic Card page's About panel (MagicCardAbout.vue). Keep in the same shape as
// ../es/magicCard.ts. The card faces themselves are not translated: each one reproduces a
// printed card in the language it was printed in.

export default {
  about: [
    'A Magic: The Gathering card whose art is a live 3D scene, seen through the card like a window as it tilts toward the pointer.',
    'The printed cards below were used as references for the look and feel, not copied one to one: the frames and the scenes are reinterpretations of them.'
  ],
  credits: {
    forestArt: 'Forest card art by John Avon.',
    wallOfMistArt: 'Wall of Mist card art by Tianhua X.',
    dragonAvaroArt: 'Dragón avaro card art by Johan Grenier.',
    cardText: 'Card text and frames ™ & © Wizards of the Coast.',
    // {treeModels} is a link with the text of treeModelsLink.
    forestScene: '{treeModels} for the Forest scene.',
    treeModelsLink: 'Tree models',
    // {dragon}, {goldPile} and {cliff} are links with the texts below.
    dragonScene: '{dragon} and {goldPile} and {cliff} for the Dragón avaro scene.',
    dragonLink: 'Red dragon model',
    goldPileLink: 'gold pile',
    cliffLink: 'cliff Gaussian splat',
    // {pen} is a link with the text of penLink.
    parchment: 'Parchment backdrop after {pen}.',
    penLink: "stevenmonson's pen"
  },
  referenceAlts: {
    forest: 'The printed Forest card by John Avon',
    wallOfMist: 'The printed Wall of Mist card by Tianhua X',
    dragonAvaro: 'The printed Dragón avaro card by Johan Grenier'
  },
  // The cards on the page (ShowcaseCard.vue). {name} is the card's printed name.
  card: {
    // The card's accessible name; pressing it shows the card larger.
    label: '{name} card',
    // Shown while the card is enlarged; takes its art full screen.
    fullscreen: 'Full screen',
    // In the card's place until its scene has loaded.
    loading: 'Loading {name}…'
  }
}
