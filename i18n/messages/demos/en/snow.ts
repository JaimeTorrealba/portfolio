// The Snow page's About panel (SnowAbout.vue). Keep in the same shape as ../es/snow.ts.
// Reference titles stay as published.

export default {
  about: {
    body: "Fresh snow settling on any 3D model. It is a real body of snow, not a texture: built the way Blender's Real Snow add-on builds it, from blobs scattered over every face that can hold snow and melted into one mesh. Each blob sits on the surface, half sunk into the model, so the snow is always attached and its rims round over edges.",
    // {glb} and {gltf} are the file extensions, set as code.
    model:
      'It starts on a torus. Choose your own {glb} / {gltf} from the Model section of the panel, or drop it on the page (Y-up, as glTF already is).',
    gpu: 'The snow is built on the GPU, so it follows the sliders live — and nothing is rebuilt while nothing changes. It needs a browser with WebGPU.'
  },
  howItWorks: [
    {
      label: 'Where flakes land.',
      text: "The model is drawn once from the sky, along the direction the snow falls; a point that sits below the first surface hit is sheltered. Several samples give a soft shelter edge, and tilting the fall with the wind piles snow on windward faces. (Real Snow has no such test; this is Fearing's.)"
    },
    {
      label: 'Where it stays.',
      text: 'Snow holds only below its angle of repose; steeper slopes shed it, with a soft fade in between.'
    },
    {
      label: 'Wind.',
      text: "Behind anything the wind has to climb over, snow piles up; on exposed crests it is scoured away (Winstral's upwind-slope index). On flat tops just before a downwind drop, snow is carried out over the edge into a cornice."
    },
    {
      label: 'The body.',
      text: 'Blobs are scattered over the faces that hold snow, as many per square metre as the depth calls for, each sized by the wind, noise and lumpiness. A compute pass sums their soft fields into a grid and Surface Nets, also in compute, turns it into the mesh.'
    },
    {
      label: 'On the model.',
      text: 'Faces too steep to hold a layer, and walls the slanted snow is driven against, catch a speckled powder. Just below the snow the model is darker and glossier, wet where it melts.'
    },
    {
      label: 'How it looks.',
      text: "A rough dielectric with ice's refractive index, a blue-tinted translucency, a world-space grain bump, and glints from randomly oriented ice crystals that twinkle as you move."
    }
  ],
  references: [
    'Paul Fearing, “Computer Modelling of Fallen Snow”, SIGGRAPH 2000.',
    'Per Ohlsson & Stefan Seipel, “Real-time Rendering of Accumulated Snow”, SIGRAD 2004.',
    'Morten S. Mikkelsen, “Bump Mapping Unparametrized Surfaces on the GPU”, 2010.',
    'Colin Barré-Brisebois & Marc Bouchard, “Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look”, GDC 2011.',
    'Wenzel Jakob et al., “Discrete Stochastic Microfacet Models”, SIGGRAPH 2014.',
    'Stephen G. Warren, “Optical Properties of Snow”, Reviews of Geophysics, 1982.',
    "Marco Pavanello & Drew Perttula, Blender's “Real Snow” add-on (v1.3, bundled up to Blender 4.1): up-facing faces, scattered metaballs melted into one snow body.",
    'Geoff Wyvill et al., “Data Structure for Soft Objects”, The Visual Computer, 1986.',
    'Adam Winstral, Kelly Elder & Robert E. Davis, “Spatial Snow Modeling of Wind-Redistributed Snow Using Terrain-Based Parameters”, Journal of Hydrometeorology, 2002.',
    'John Lekner & Michael C. Dorf, “Why Some Things Are Darker When Wet”, Applied Optics, 1988.',
    'Sarah Gibson, “Constrained Elastic Surface Nets”, MICCAI 1998.'
  ],
  credits: {
    // {file} is the HDRI's path, set as code.
    hdri: 'Snowy hillside HDRI ({file}).'
  }
}
