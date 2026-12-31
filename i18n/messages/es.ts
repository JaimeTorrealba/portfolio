// Every UI string on the site in Spanish: same keys as en.ts (see the notes there). A key
// missing here falls back to English.
//
// Draft: the home page strings (sound, loader, menu, cards, homeText) are a first
// translation, to be reviewed by hand. The Garden and error strings were already reviewed.

import demosCommon from './demos/es/common.ts'
import demosMagicCard from './demos/es/magicCard.ts'
import demosMoss from './demos/es/moss.ts'
import demosSnow from './demos/es/snow.ts'

export default {
  common: {
    homeLink: 'Inicio',
    gardenLink: 'Jardín',
    demosLink: 'Demos',
    opensInNewTab: '(se abre en una pestaña nueva)'
  },

  readingLanguage: {
    toggleLabel: 'Idioma de lectura: español. Cambiar a inglés',
    changed: 'Ahora lees en español'
  },

  settings: {
    open: 'Ajustes'
  },

  motion: {
    pause: 'Pausar animaciones',
    play: 'Reanudar animaciones'
  },

  cookies: {
    label: 'Cookies',
    message: 'Este sitio usa cookies de Google Analytics para contar las visitas. Solo se guardan si las aceptas.',
    accept: 'Aceptar',
    reject: 'Rechazar',
    settingsLabel: 'Ajustes de cookies'
  },

  sound: {
    promptLabel: '¿Cómo quieres entrar?',
    fullExperience: 'Experiencia completa',
    muted: 'Mejor sin sonido, por favor',
    mute: 'Silenciar',
    unmute: 'Activar sonido'
  },

  loader: {
    loading: 'Cargando'
  },

  menu: {
    aboutMe: 'Sobre mí',
    garden: 'Jardín',
    experience: 'Experiencia',
    demos: 'Demos',
    workInProgress: 'En construcción'
  },

  cards: {
    close: 'Cerrar',
    closeLabel: 'Cerrar tarjeta',
    socialProfileLabel: '{name} en {network}',
    experienceHeading: 'Experiencia',
    companyLogoAlt: 'Logo de {company}'
  },

  homeText: {
    socialProfiles: 'Redes sociales',
    otherSites: 'Otros sitios',
    experienceHeading: 'Experiencia',
    roleAtCompany: '{role} en {company}',
    gardenHeading: 'Jardín',
    gardenIntro:
      'Notas y enlaces a charlas, podcasts, cursos y proyectos de código abierto publicados en otros sitios.',
    noteLabel: 'Nota',
    demosHeading: 'Demos',
    demosIntro: 'Experimentos 3D en tiempo real, cada uno en su propia página.',
    resourceLanguageSuffixes: { en: ' (en inglés)', es: ' (en español)' }
  },

  garden: {
    heading: 'Jardín',
    isEmpty: 'Aún no hay nada plantado.',
    navLabel: 'Jardín',
    pointerBadges: {
      post: 'Artículo',
      talk: 'Charla',
      podcast: 'Podcast',
      course: 'Curso',
      oss: 'Código abierto'
    },
    resourceLanguageNotes: { en: 'En inglés', es: 'En español' },
    pointerPage: {
      openResource: {
        post: 'Leer el artículo',
        talk: 'Ver la charla',
        podcast: 'Escuchar el episodio',
        course: 'Ir al curso',
        oss: 'Ver el repositorio'
      },
      platformsHeading: 'También en',
      creatorHeading: 'Más de {name}',
      shareHeading: 'Compartir',
      profilesHeading: 'Encuéntrame en'
    }
  },

  error: {
    pageNotFound: 'Página no encontrada',
    somethingWentWrong: 'Algo salió mal',
    navLabel: 'Adónde ir ahora'
  },

  demos: { ...demosCommon, magicCard: demosMagicCard, moss: demosMoss, snow: demosSnow }
}
