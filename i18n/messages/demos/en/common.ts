// The Demos list (/demos) and the frame around every demo page. Merged into
// i18n/messages/en.ts under `demos`; keep in the same shape as ../es/common.ts. Same rules
// as en.ts: `{name}` is a placeholder, and a literal @, {, } or | must be escaped.

export default {
  heading: 'Demos',
  intro: 'Real-time 3D experiments, each one a single idea taken as far as it would go.',
  navLabel: 'Demos',
  // The link back to the list from a demo page, after a "←".
  backLink: 'All demos',
  cardAlt: '{title} demo',
  // The rotating carousel the list turns into on wide screens (CircularCarousel.vue).
  carousel: {
    // The carousel's accessible name, and what screen readers call it and each card.
    label: 'Demos carousel',
    roleDescription: 'carousel',
    slideRoleDescription: 'slide',
    // A card's accessible name, also announced when it comes to the front. {title} is the
    // demo's title, {position} and {count} are numbers ("Snow, 3 of 4").
    slideLabel: '{title}, {position} of {count}',
    // Stands in for {title} when a card has none.
    untitledSlide: 'Image {position}',
    // The button that stops and restarts the rotation.
    pause: 'Pause',
    play: 'Play'
  },
  // The info button at the bottom right of a demo page and the panel it opens.
  aboutLabel: 'About this demo',
  closeLabel: 'Close',
  sections: {
    about: 'About',
    howItWorks: 'How it works',
    references: 'References',
    credits: 'Credits'
  },
  // Keyed by the slug in shared/demos.ts. The English copies are also the head, sitemap and
  // llms.txt text (shared/demoEnglishText.ts).
  list: {
    'hair-mesh': {
      title: 'Hair Mesh',
      description:
        "A three.js take on Cem Yuksel's Hair Mesh Rendering demo: hair grown from a hair mesh, with a guide cage you can drag to restyle it."
    },
    'magic-card': {
      title: 'Magic Card',
      description:
        'Magic: The Gathering cards whose art is a live 3D scene, seen through the card like a window as it tilts toward the pointer.'
    },
    moss: {
      title: 'Moss',
      description:
        'Moss growing on any 3D model, on the side turned away from the light, regrowing live as the light moves.'
    },
    snow: {
      title: 'Snow',
      description:
        'Fresh snow settling on any 3D model, built on the GPU so it follows the sliders live.'
    }
  }
}
