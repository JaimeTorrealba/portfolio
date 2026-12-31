// Every UI string on the site in UK English, per screen: the labels, buttons, dialogs and
// screen-reader text around the content. The content itself lives elsewhere, split per
// language in files: Garden Entries in content/en and content/es, and the profile (bio,
// job title, experiences, site descriptions) in shared/profile.ts (English) and
// i18n/profileSpanish.ts. Keep this file and es.ts in the same shape (same keys).
//
// Read through vue-i18n's `t()`, so `{name}` is a placeholder, and `@`, `{`, `}` and `|`
// are special: write a literal one as {'@'}, {'{'}, {'}'} or {'|'}.
//
// The server (llms.txt, the Markdown twins) also reads the Garden badges from here: those
// surfaces are always in English (docs/adr/0001).

import demosCommon from './demos/en/common.ts'
import demosMagicCard from './demos/en/magicCard.ts'
import demosMoss from './demos/en/moss.ts'
import demosSnow from './demos/en/snow.ts'

export default {
  common: {
    homeLink: 'Home',
    gardenLink: 'Garden',
    demosLink: 'Demos',
    opensInNewTab: '(opens in a new tab)'
  },

  readingLanguage: {
    // The toggle's accessible name continues after the visible "EN" and "ES" (settings menu).
    toggleLabel: 'Reading language: English. Switch to Spanish',
    changed: 'Now reading in English'
  },

  // The gear button at the top right that opens the settings menu.
  settings: {
    open: 'Settings'
  },

  // The settings menu option that pauses every animation on the site (reduced motion), and
  // plays them again. Accessible names: the button only shows an icon.
  motion: {
    pause: 'Pause animations',
    play: 'Play animations'
  },

  // The cookie banner (CookieBanner.vue) and the settings menu option that reopens it.
  cookies: {
    // The banner's accessible name.
    label: 'Cookies',
    message: 'This site uses Google Analytics cookies to count visits. They are only set if you accept.',
    accept: 'Accept',
    reject: 'Reject',
    // The settings menu option's accessible name.
    settingsLabel: 'Cookie settings'
  },

  // The sound choice over the loading screen, and the sound option of the settings menu.
  sound: {
    promptLabel: 'How do you want to enter?',
    fullExperience: 'Full experience',
    muted: 'Better mute, please',
    mute: 'Mute',
    unmute: 'Unmute'
  },

  loader: {
    loading: 'Loading'
  },

  menu: {
    aboutMe: 'About me',
    garden: 'Garden',
    experience: 'Experience',
    demos: 'Demos',
    workInProgress: 'Work in progress'
  },

  // The About me and Experience cards (dialogs).
  cards: {
    close: 'Close',
    closeLabel: 'Close card',
    socialProfileLabel: '{name} on {network}',
    experienceHeading: 'Experience',
    companyLogoAlt: '{company} logo'
  },

  // The text version of the home page (AccessibleContent.vue): visually hidden, read by
  // screen readers.
  homeText: {
    socialProfiles: 'Social profiles',
    otherSites: 'Other sites',
    experienceHeading: 'Experience',
    roleAtCompany: '{role} at {company}',
    gardenHeading: 'Garden',
    gardenIntro: 'Notes, and links to talks, podcasts, courses and open source published elsewhere.',
    noteLabel: 'Note',
    demosHeading: 'Demos',
    demosIntro: 'Real-time 3D experiments, each on its own page.',
    // After a Pointer's badge when its Resource is in the other language.
    resourceLanguageSuffixes: { en: ' (in English)', es: ' (in Spanish)' }
  },

  garden: {
    heading: 'Garden',
    isEmpty: 'Nothing planted yet.',
    navLabel: 'Garden',
    // Keyed by the badge key: the Pointer's type, or its Kind for an Other.
    pointerBadges: {
      post: 'Post',
      talk: 'Talk',
      podcast: 'Podcast',
      course: 'Course',
      oss: 'Open source'
    },
    // Shown on a Pointer whose Resource language differs from the Reading language.
    resourceLanguageNotes: { en: 'In English', es: 'In Spanish' },
    // A Pointer's own page (GardenPointer.vue).
    pointerPage: {
      // The main link out to the Resource, keyed like pointerBadges.
      openResource: {
        post: 'Read the post',
        talk: 'Watch the talk',
        podcast: 'Listen to the episode',
        course: 'Go to the course',
        oss: 'See the repository'
      },
      platformsHeading: 'Also on',
      creatorHeading: 'More from {name}',
      shareHeading: 'Share',
      profilesHeading: 'Find me on'
    }
  },

  error: {
    pageNotFound: 'Page not found',
    somethingWentWrong: 'Something went wrong',
    navLabel: 'Where to go next'
  },

  // The Demos list and each demo's page, one file per page in messages/demos/en/.
  demos: { ...demosCommon, magicCard: demosMagicCard, moss: demosMoss, snow: demosSnow }
}
