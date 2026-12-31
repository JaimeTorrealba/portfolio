// Spanish copy of ../en/snow.ts (same keys). Reference titles stay as published; only the
// notes after them are translated. Draft: a first translation, to be reviewed by hand.

export default {
  about: {
    body: 'Nieve recién caída que se posa sobre cualquier modelo 3D. Es un cuerpo de nieve real, no una textura: se construye como lo hace el complemento Real Snow de Blender, a partir de gotas repartidas por cada cara que puede sostener nieve y fundidas en una sola malla. Cada gota se apoya en la superficie, medio hundida en el modelo, así que la nieve siempre está pegada y sus bordes se redondean sobre las aristas.',
    model:
      'Empieza sobre un toro. Elige tu propio {glb} / {gltf} en la sección Model del panel, o suéltalo sobre la página (con el eje Y hacia arriba, como ya viene en glTF).',
    gpu: 'La nieve se construye en la GPU, así que sigue los controles en vivo, y no se reconstruye nada mientras nada cambia. Necesita un navegador con WebGPU.'
  },
  howItWorks: [
    {
      label: 'Dónde caen los copos.',
      text: 'El modelo se dibuja una vez desde el cielo, en la dirección en la que cae la nieve; un punto que queda por debajo de la primera superficie alcanzada está a cubierto. Varias muestras suavizan el borde de esa sombra, e inclinar la caída con el viento acumula nieve en las caras de barlovento. (Real Snow no tiene esta prueba; es la de Fearing.)'
    },
    {
      label: 'Dónde se queda.',
      text: 'La nieve solo se sostiene por debajo de su ángulo de reposo; las pendientes más empinadas la sueltan, con un fundido suave entre medias.'
    },
    {
      label: 'Viento.',
      text: 'Detrás de todo lo que el viento tiene que remontar, la nieve se acumula; en las crestas expuestas se la lleva (el índice de pendiente a barlovento de Winstral). En las cimas planas justo antes de una caída a sotavento, la nieve sale por encima del borde y forma una cornisa.'
    },
    {
      label: 'El cuerpo.',
      text: 'Las gotas se reparten por las caras que sostienen nieve, tantas por metro cuadrado como pide la profundidad, cada una con un tamaño según el viento, el ruido y lo grumosa que sea. Un pase de cómputo suma sus campos suaves en una rejilla, y Surface Nets, también en cómputo, la convierte en la malla.'
    },
    {
      label: 'Sobre el modelo.',
      text: 'Las caras demasiado empinadas para sostener una capa, y las paredes contra las que el viento empuja la nieve inclinada, reciben un polvo moteado. Justo debajo de la nieve el modelo se ve más oscuro y brillante, mojado donde se derrite.'
    },
    {
      label: 'Cómo se ve.',
      text: 'Un dieléctrico rugoso con el índice de refracción del hielo, una translucidez teñida de azul, un relieve granulado en espacio de mundo y destellos de cristales de hielo orientados al azar que titilan al moverte.'
    }
  ],
  references: [
    'Paul Fearing, “Computer Modelling of Fallen Snow”, SIGGRAPH 2000.',
    'Per Ohlsson & Stefan Seipel, “Real-time Rendering of Accumulated Snow”, SIGRAD 2004.',
    'Morten S. Mikkelsen, “Bump Mapping Unparametrized Surfaces on the GPU”, 2010.',
    'Colin Barré-Brisebois & Marc Bouchard, “Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look”, GDC 2011.',
    'Wenzel Jakob et al., “Discrete Stochastic Microfacet Models”, SIGGRAPH 2014.',
    'Stephen G. Warren, “Optical Properties of Snow”, Reviews of Geophysics, 1982.',
    'Marco Pavanello & Drew Perttula, el complemento “Real Snow” de Blender (v1.3, incluido hasta Blender 4.1): caras orientadas hacia arriba y metabolas repartidas fundidas en un solo cuerpo de nieve.',
    'Geoff Wyvill et al., “Data Structure for Soft Objects”, The Visual Computer, 1986.',
    'Adam Winstral, Kelly Elder & Robert E. Davis, “Spatial Snow Modeling of Wind-Redistributed Snow Using Terrain-Based Parameters”, Journal of Hydrometeorology, 2002.',
    'John Lekner & Michael C. Dorf, “Why Some Things Are Darker When Wet”, Applied Optics, 1988.',
    'Sarah Gibson, “Constrained Elastic Surface Nets”, MICCAI 1998.'
  ],
  credits: {
    hdri: 'HDRI de ladera nevada ({file}).'
  }
}
