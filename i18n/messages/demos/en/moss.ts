// The Moss page's About panel (MossAbout.vue). Keep in the same shape as ../es/moss.ts.
// Reference titles stay as published.

export default {
  about: {
    light:
      'Moss growing on any 3D model, on the side turned away from the light. One directional light is the only thing that decides where it grows: move it in the Light section of the panel and the moss regrows on the new dark side, live. The fill light only lets you see the moss; it plays no part in where it grows.',
    body: "The moss is real geometry, not a texture: a cushion body built like the snow demo's snow, fuzz drawn as stems through stacked shells, and spore stalks on the mature cushions. Around it, the model itself picks up a green film and a damp, dark band.",
    // {glb} and {gltf} are the file extensions, set as code.
    model:
      'It starts on a torus. Choose your own {glb} / {gltf} from the Model section of the panel, or drop it on the page. It needs a browser with WebGPU.'
  },
  howItWorks: [
    {
      label: 'Where it grows.',
      text: 'Moss needs to stay damp, and the side the light never reaches dries out last. Faces turned away from the light hold moss, fading out a set angle round from the dark side. The model is also drawn once from the light; faces turned to it but shaded by another part (the inside of the ring) grow moss too.'
    },
    {
      label: 'The body.',
      text: 'Blobs are scattered over the faces that can hold moss, swollen into domed cushions by a low noise, each half sunk into the model so the moss is always attached. A compute pass sums their soft fields into a grid and Surface Nets, also in compute, turns it into the mesh.'
    },
    {
      label: 'The fuzz.',
      text: "The body is drawn again once per shell, each pushed further out and cut down to the stems crossing it — cones that narrow to their tips, darker at their feet. Thin moss at a cushion's edge grows shorter, sparser fuzz. Far away, stems smaller than a pixel turn into soft velvet instead of sparkling noise."
    },
    {
      label: 'Spore stalks.',
      text: 'After each build, a compute pass scatters red-brown stalks with nodding capsules over the mature cushions.'
    },
    {
      label: 'How it looks.',
      text: 'Moss leaves are one cell thick, so light shines through them: the fuzz glows yellow-green where the light catches its rim from behind.'
    },
    {
      label: 'On the model.',
      text: 'A film of young moss spreads in blotches past the cushions, and the model is darker and glossier where the moss holds water against it.'
    }
  ],
  references: [
    'Jerome Lengyel, Emil Praun, Adam Finkelstein & Hugues Hoppe, “Real-Time Fur over Arbitrary Surfaces”, I3D 2001.',
    'Per Ohlsson & Stefan Seipel, “Real-time Rendering of Accumulated Snow”, SIGRAD 2004 — the occlusion map, here looking from the light instead of the sky.',
    'Geoff Wyvill et al., “Data Structure for Soft Objects”, The Visual Computer, 1986.',
    'Sarah Gibson, “Constrained Elastic Surface Nets”, MICCAI 1998.',
    'Colin Barré-Brisebois & Marc Bouchard, “Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look”, GDC 2011.',
    'John Lekner & Michael C. Dorf, “Why Some Things Are Darker When Wet”, Applied Optics, 1988.',
    'Janice M. Glime, “Bryophyte Ecology”, Michigan Technological University.'
  ]
}
