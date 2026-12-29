// Every UI string on the Garden pages and the 404, per Reading language. English uses UK
// spelling. Entry text (titles, descriptions, Note bodies) lives in each Entry's own copy
// under content/en and content/es, not here.

export const GARDEN_UI_STRINGS = {
  en: {
    gardenHeading: 'Garden',
    gardenIsEmpty: 'Nothing planted yet.',
    gardenNavLabel: 'Garden',
    gardenLink: 'Garden',
    homeLink: 'Home',
    opensInNewTab: '(opens in a new tab)',
    // Keyed by the badge key: the Pointer's type, or its Kind for an Other.
    pointerBadges: {
      post: 'Post',
      talk: 'Talk',
      podcast: 'Podcast',
      course: 'Course',
      oss: 'Open source',
    },
    // Shown on a Pointer whose Resource language differs from the Reading language.
    resourceLanguageNotes: { en: 'In English', es: 'In Spanish' },
    readingLanguageToggleLabel: 'Reading language: English. Switch to Spanish',
    readingLanguageChanged: 'Now reading in English',
    pageNotFound: 'Page not found',
    somethingWentWrong: 'Something went wrong',
    errorNavLabel: 'Where to go next',
  },
  es: {
    gardenHeading: 'Jardín',
    gardenIsEmpty: 'Aún no hay nada plantado.',
    gardenNavLabel: 'Jardín',
    gardenLink: 'Jardín',
    homeLink: 'Inicio',
    opensInNewTab: '(se abre en una pestaña nueva)',
    pointerBadges: {
      post: 'Artículo',
      talk: 'Charla',
      podcast: 'Podcast',
      course: 'Curso',
      oss: 'Código abierto',
    },
    resourceLanguageNotes: { en: 'En inglés', es: 'En español' },
    readingLanguageToggleLabel: 'Idioma de lectura: español. Cambiar a inglés',
    readingLanguageChanged: 'Ahora lees en español',
    pageNotFound: 'Página no encontrada',
    somethingWentWrong: 'Algo salió mal',
    errorNavLabel: 'Adónde ir ahora',
  },
}
