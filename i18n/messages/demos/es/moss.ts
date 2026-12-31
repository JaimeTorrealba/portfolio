// Spanish copy of ../en/moss.ts (same keys). Reference titles stay as published; only the
// notes after them are translated. Draft: a first translation, to be reviewed by hand.

export default {
  about: {
    light:
      'Musgo que crece sobre cualquier modelo 3D, en el lado opuesto a la luz. Una única luz direccional es lo único que decide dónde crece: muévela en la sección Light del panel y el musgo vuelve a crecer en vivo en el nuevo lado oscuro. La luz de relleno solo sirve para ver el musgo; no influye en dónde crece.',
    body: 'El musgo es geometría real, no una textura: un cuerpo de cojines construido como la nieve de la demo de nieve, una pelusa dibujada como tallos a través de capas apiladas, y cápsulas de esporas sobre los cojines maduros. Alrededor, el propio modelo toma una película verde y una franja húmeda y oscura.',
    model:
      'Empieza sobre un toro. Elige tu propio {glb} / {gltf} en la sección Model del panel, o suéltalo sobre la página. Necesita un navegador con WebGPU.'
  },
  howItWorks: [
    {
      label: 'Dónde crece.',
      text: 'El musgo necesita mantenerse húmedo, y el lado al que nunca llega la luz es el último en secarse. Las caras opuestas a la luz sostienen musgo, que se desvanece a cierto ángulo del lado oscuro. El modelo también se dibuja una vez desde la luz; las caras que miran hacia ella pero quedan a la sombra de otra parte (el interior del anillo) también crían musgo.'
    },
    {
      label: 'El cuerpo.',
      text: 'Las gotas se reparten por las caras que pueden sostener musgo, hinchadas en cojines abombados por un ruido suave, cada una medio hundida en el modelo para que el musgo siempre esté pegado. Un pase de cómputo suma sus campos suaves en una rejilla, y Surface Nets, también en cómputo, la convierte en la malla.'
    },
    {
      label: 'La pelusa.',
      text: 'El cuerpo se vuelve a dibujar una vez por capa, cada una desplazada más hacia fuera y recortada a los tallos que la atraviesan: conos que se estrechan hacia la punta, más oscuros en la base. El musgo fino del borde de un cojín cría una pelusa más corta y escasa. De lejos, los tallos más pequeños que un píxel se convierten en un terciopelo suave en lugar de ruido centelleante.'
    },
    {
      label: 'Cápsulas de esporas.',
      text: 'Tras cada construcción, un pase de cómputo reparte tallos pardo rojizos con cápsulas colgantes sobre los cojines maduros.'
    },
    {
      label: 'Cómo se ve.',
      text: 'Las hojas del musgo tienen una sola célula de grosor, así que la luz las atraviesa: la pelusa brilla en verde amarillento donde la luz le alcanza el borde por detrás.'
    },
    {
      label: 'Sobre el modelo.',
      text: 'Una película de musgo joven se extiende a manchas más allá de los cojines, y el modelo se ve más oscuro y brillante donde el musgo retiene agua contra él.'
    }
  ],
  references: [
    'Jerome Lengyel, Emil Praun, Adam Finkelstein & Hugues Hoppe, “Real-Time Fur over Arbitrary Surfaces”, I3D 2001.',
    'Per Ohlsson & Stefan Seipel, “Real-time Rendering of Accumulated Snow”, SIGRAD 2004: el mapa de oclusión, aquí mirando desde la luz en lugar del cielo.',
    'Geoff Wyvill et al., “Data Structure for Soft Objects”, The Visual Computer, 1986.',
    'Sarah Gibson, “Constrained Elastic Surface Nets”, MICCAI 1998.',
    'Colin Barré-Brisebois & Marc Bouchard, “Approximating Translucency for a Fast, Cheap and Convincing Subsurface Scattering Look”, GDC 2011.',
    'John Lekner & Michael C. Dorf, “Why Some Things Are Darker When Wet”, Applied Optics, 1988.',
    'Janice M. Glime, “Bryophyte Ecology”, Michigan Technological University.'
  ]
}
