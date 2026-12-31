// The Spanish text of the profile, laid over the English in shared/profile.ts (which also
// holds everything that never changes with the language: names, URLs, logos, order). Only
// the home page reads it; llms.txt, the Markdown twins, the JSON-LD and the head stay in
// English (docs/adr/0001). A field missing here falls back to the English one.
//
// Draft: a first translation, to be reviewed by hand.

export const personSpanish = {
  jobTitle: 'Desarrollador creativo',
  // The two paragraphs of the About me card.
  bio: [
    'Creatdor de web inmersivas, creativas, 3D en la web, microinteracciones, animaciones expresivas, diseño fluido (fluid design apple) y algoritmos genéricos',
    'Un sition web debe hacerte sentir... cada interfaz tiene que ser única'
  ] as [string, string]
}

// Keyed like `sites` in shared/profile.ts.
export const sitesSpanish = {
  lab: {
    label: 'Laboratorio creativo',
    description: 'Laboratorio creativo de demos independientes de 3D, shaders y animación.'
  }
}

// Keyed by each experience's `id` in shared/profile.ts.
export const experiencesSpanish = {
  'push-security': {
    role: 'Desarrollador de software sénior',
    period: 'nov 2024 – oct 2026',
    description: 'Referente en el sector de la seguridad en el navegador.'
  },
  tres: {
    role: 'Mantenedor de código abierto',
    period: 'nov 2022 – oct 2024 · oct 2025 – actualidad',
    description:
      'Tres.js es una librería de código abierto para crear experiencias 3D con Vue.js y Three.js.'
  },
  sky: {
    role: 'Desarrollador front-end',
    period: 'sep 2022 – abr 2024',
    description: 'SKY es una de las mayores aerolíneas low cost de Latinoamérica.'
  },
  edteam: {
    role: 'Formador',
    period: 'may 2023 – sep 2023',
    description: 'EDteam, la conocida plataforma de cursos online de Latinoamérica.'
  },
  lemu: {
    role: 'Desarrollador front-end',
    period: 'mar 2022 – sep 2022',
    description: 'Lemu es una startup centrada en parques de conservación y vida salvaje.'
  },
  ripley: {
    role: 'Desarrollador full stack',
    period: 'jul 2019 – mar 2022',
    description: 'Una de las mayores empresas de retail de Chile.'
  },
  coaniquem: {
    role: 'Desarrollador front-end',
    period: 'feb 2017 – jul 2019',
    description:
      'Coaniquem es una ONG que ayuda gratis a niños que se recuperan de quemaduras graves en Chile.'
  }
}
