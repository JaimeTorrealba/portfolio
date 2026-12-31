// Everything the site says about Jaime, in one place. The cards, the hidden semantic
// layer (AccessibleContent.vue), the <head> metadata and JSON-LD in app.vue, and the
// llms.txt / Markdown / sitemap routes in server/ all read from here, so a new job only
// has to be added once. Talks, podcasts, courses and open source are Garden Entries
// (content/en and content/es), which the same layer and routes list.
//
// Imported as `#shared/profile` from both app/ and server/.

export const site = {
  url: 'https://jaimetorrealba.com',
  name: 'Jaime Torrealba',
  title: 'Jaime Torrealba — Creative Developer | Three.js & TresJS',
  description:
    'Jaime Torrealba is a creative developer building immersive web experiences and real-time 3D with Three.js, TresJS, Vue.js and GSAP. Talks and open source.',
  language: 'en',
  locale: 'en_GB',
  twitter: '@jaimebboyjt',
  // When the home page's content last changed (YYYY-MM-DD). The sitemap's <lastmod> for
  // `/` reads it, so bump it with any edit to the bio, socials or experiences, and when a
  // Garden Entry or a demo (shared/demos.ts) is added, removed or its title or description
  // changes: the hidden accessible layer and the Markdown twin of the home page list them all.
  updated: '2026-12-31',
  image: {
    path: '/img/Foto_Perfil.webp',
    width: 547,
    height: 456,
    alt: 'Portrait of Jaime Torrealba'
  }
}

export const person = {
  name: 'Jaime Torrealba',
  givenName: 'Jaime',
  familyName: 'Torrealba',
  alternateName: 'JT',
  jobTitle: 'Creative developer',
  // The two paragraphs of the About me card, verbatim.
  bio: [
    'Expert on immersive web experiences, real-time 3D, micro-interactions, expressive animations, fluid design and generic algorithms',
    'A website is about what you feel, not what you see, each UI needs to be unique'
  ] as [string, string],
  knowsAbout: [
    'Three.js',
    'TresJS',
    'Vue.js',
    'GSAP',
    'WebGL',
    'Real-time 3D',
    'Creative coding',
    'Web animation'
  ]
}

// A link to one of Jaime's profiles or sites.
export interface ProfileLink {
  label: string
  url: string
  description?: string
}

// Keyed so RRSS.vue can pick each link by name; insertion order is the display order.
export const socials: Record<'bluesky' | 'twitter' | 'github' | 'linkedin' | 'codepen', ProfileLink> = {
  bluesky: { label: 'Bluesky', url: 'https://bsky.app/profile/jaimebboyjt.bsky.social' },
  twitter: { label: 'Twitter', url: 'https://twitter.com/jaimebboyjt' },
  github: { label: 'GitHub', url: 'https://github.com/JaimeTorrealba' },
  linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/jaime-torrealba-cordova/' },
  codepen: { label: 'CodePen', url: 'https://codepen.io/jaime_torrealba' }
}

// Jaime's own sites, linked straight from the menu (theMenu.vue); each opens in a new tab.
// The Demos used to be one of them (demos.jaimetorrealba.com); they are pages of this site
// now (shared/demos.ts).
export const sites: Record<'lab', Required<ProfileLink>> = {
  lab: {
    label: 'Creative lab',
    url: 'https://lab.jaimetorrealba.com/',
    description: 'Creative lab of standalone 3D, shader and animation demos.'
  }
}

export interface Experience {
  id: string
  title: string
  role: string
  period: string
  description: string
  logo: string
  logoBg?: string
}

// Most recent first, as shown in the Experience card.
export const experiences: Experience[] = [
  {
    id: 'push-security',
    title: 'Push Security',
    role: 'Senior Software Developer',
    period: 'Nov 2024 – Oct 2026',
    description: 'Top leader in the browser security space.',
    logo: '/img/logos/push-security.svg'
  },
  {
    id: 'tres',
    title: 'Tres.js',
    role: 'OSS maintainer',
    period: 'Nov 2022 – Oct 2024 · Oct 2025 – Present',
    description:
      'Tres.js is an open-source library for building 3D experiences using Vue.js and Three.js.',
    logo: '/img/logos/tres-js.svg'
  },
  {
    id: 'sky',
    title: 'SKY',
    role: 'Front-end Developer',
    period: 'Sep 2022 – Apr 2024',
    description: 'SKY is one of the largest budget airlines in Latin America.',
    logo: '/img/logos/sky.svg'
  },
  {
    id: 'edteam',
    title: 'EDteam',
    role: 'Educator',
    period: 'May 2023 – Sep 2023',
    description: 'EDteam famous platform (for online courses in Latin America).',
    logo: '/img/logos/edteam.svg'
  },
  {
    id: 'lemu',
    title: 'Lemu',
    role: 'Front-end Developer',
    period: 'Mar 2022 – Sep 2022',
    description: 'Lemu is a startup focused on conservation parks and wildlife.',
    logo: '/img/logos/lemu.png'
  },
  {
    id: 'ripley',
    title: 'Ripley',
    role: 'Full Stack Developer',
    period: 'Jul 2019 – Mar 2022',
    description: 'One of the biggest retail companies in Chile.',
    logo: '/img/logos/ripley.png',
    logoBg: '#111'
  },
  {
    id: 'coaniquem',
    title: 'Coaniquem',
    role: 'Front-end Developer',
    period: 'Feb 2017 – Jul 2019',
    description:
      'Coaniquem is an NGO that helps children recovering from severe burns for free in Chile.',
    logo: '/img/logos/coaniquem.png'
  }
]
