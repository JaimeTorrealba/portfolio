// Everything on the site in one plain-text file. Served (and prerendered) by
// server/routes/llms-full.txt.ts.

import { site, person, socials, sites, experiences } from '#shared/profile'
import { isNote, isOtherOfKind } from '#shared/garden'
import {
  RESOURCE_LANGUAGE_NAMES,
  getGardenEntryLink,
  getGardenEntryTypeLabel,
  getResourceLanguageSuffix
} from '#shared/gardenEntryEnglishText'
import {
  DEMOS_PAGE_URL,
  GARDEN_PAGE_URL,
  HOME_PAGE_URL,
  demoListItems,
  currentExperiences,
  currentRolesText,
  joinPlainTextBlocks,
  toPlainTextSentence
} from './llmTextParts'
import type { EnglishGardenEntry } from './gardenEntries'

type Experience = (typeof experiences)[number]
type FaqPair = [question: string, answer: string]

const isPointerOfType = (type: string) => (gardenEntry: EnglishGardenEntry) => gardenEntry.type === type

const toLinkedTitles = (gardenEntries: EnglishGardenEntry[]) =>
  gardenEntries
    .map((gardenEntry) => `[${gardenEntry.title}](${getGardenEntryLink(gardenEntry)})`)
    .join('; ')

// A Note is read in English by default (the Spanish copy is on the same page); a
// Pointer's Resource exists in one language only.
const getGardenEntryLanguageName = (gardenEntry: EnglishGardenEntry) =>
  isNote(gardenEntry)
    ? RESOURCE_LANGUAGE_NAMES.en
    : RESOURCE_LANGUAGE_NAMES[gardenEntry.resourceLang ?? 'en']

// The Entry's page in the Garden, and for a Pointer the Resource that page links out to.
const toGardenEntryLinkLines = (gardenEntry: EnglishGardenEntry) =>
  isNote(gardenEntry)
    ? `- Link: ${getGardenEntryLink(gardenEntry)}`
    : `- Link: ${getGardenEntryLink(gardenEntry)}\n- Resource: ${gardenEntry.url}`

const toGardenEntryDetails = (gardenEntry: EnglishGardenEntry) => `### ${gardenEntry.title}

- Type: ${getGardenEntryTypeLabel(gardenEntry)}
- Language: ${getGardenEntryLanguageName(gardenEntry)}
${toGardenEntryLinkLines(gardenEntry)}
- Description: ${toPlainTextSentence(gardenEntry.description)}`

const toExperienceDetails = (experience: Experience) => `### ${experience.title}: ${experience.role}

- Period: ${experience.period}
- About: ${toPlainTextSentence(experience.description)}`

const buildTeachingAnswer = (courses: EnglishGardenEntry[]) =>
  [
    ...courses.map(
      (course) =>
        `Course: ${course.title}${getResourceLanguageSuffix(course)}. ` +
        toPlainTextSentence(course.description)
    ),
    ...experiences
      .filter((experience) => experience.role === 'Educator')
      .map((experience) => `${experience.role} at ${experience.title} (${experience.period}).`)
  ].join(' ')

const buildOpenSourceAnswer = (openSourceEntries: EnglishGardenEntry[]) =>
  [
    ...experiences
      .filter((experience) => experience.role === 'OSS maintainer')
      .map(
        (experience) =>
          `${experience.role} of ${experience.title} (${experience.period}): ` +
          toPlainTextSentence(experience.description)
      ),
    ...openSourceEntries.map(
      (openSourceEntry) =>
        `${openSourceEntry.title}: ${toPlainTextSentence(openSourceEntry.description)}`
    )
  ].join(' ')

// [question, answer] pairs; a question with nothing to answer it is left out.
const buildFaq = (gardenEntries: EnglishGardenEntry[]): FaqPair[] => {
  const talks = gardenEntries.filter(isPointerOfType('talk'))
  const podcasts = gardenEntries.filter(isPointerOfType('podcast'))
  const teachingAnswer = buildTeachingAnswer(gardenEntries.filter(isOtherOfKind('course')))
  const openSourceAnswer = buildOpenSourceAnswer(gardenEntries.filter(isOtherOfKind('oss')))
  return [
    [
      `Who is ${person.name}?`,
      `A creative developer focused on immersive web experiences, real-time 3D, micro-interactions and expressive animations. Currently ${currentRolesText}.`
    ],
    [
      `Where does ${person.name} work?`,
      currentExperiences
        .map(
          (experience) =>
            `${experience.role} at ${experience.title} (${experience.period}). ${experience.description}`
        )
        .join(' ')
    ],
    [
      `What technologies does ${person.name} work with?`,
      `${person.knowsAbout.join(', ')}. In ${person.givenName}'s words: "${person.bio[1]}"`
    ],
    talks.length && [`What talks has ${person.name} given?`, toLinkedTitles(talks)],
    podcasts.length && [`Which podcasts has ${person.name} been on?`, toLinkedTitles(podcasts)],
    teachingAnswer && [`Does ${person.name} teach?`, teachingAnswer],
    openSourceAnswer && [`What open source does ${person.name} work on?`, openSourceAnswer],
    [
      `How can I contact ${person.name}?`,
      `Through any of these profiles: ${Object.values(socials)
        .map((social) => `${social.label} (${social.url})`)
        .join(', ')}.`
    ]
  ].filter((faqPair): faqPair is FaqPair => Boolean(faqPair))
}

export const buildLlmsFullTxt = (gardenEntries: EnglishGardenEntry[]) =>
  joinPlainTextBlocks([
    `# ${person.name}: full profile`,
    `> Everything on ${HOME_PAGE_URL} as plain text, generated from the same data as the site. Short index: ${site.url}/llms.txt. Home screen as Markdown: ${site.url}/index.md.`,
    `## Summary

${person.name} (also known as "${person.alternateName}") is a creative developer. In ${person.givenName}'s own words:

> ${person.bio.join('\n>\n> ')}

- Current roles: ${currentExperiences.map((experience) => `${experience.role} at ${experience.title} (${experience.period})`).join('; ')}
- Focus areas: ${person.knowsAbout.join(', ')}
- Website: ${HOME_PAGE_URL}`,
    `## Experience

Most recent first.

${experiences.map(toExperienceDetails).join('\n\n')}`,
    gardenEntries.length
      ? `## Garden

Jaime's digital garden at ${GARDEN_PAGE_URL}. Every Entry is either a Note, read on its own page in the Garden, or a link to a talk, podcast, course or open-source project published elsewhere. Each Entry has an English and a Spanish copy; the language a linked Resource exists in is given below.

${gardenEntries.map(toGardenEntryDetails).join('\n\n')}`
      : null,
    `## Demos

Jaime's real-time 3D demos at ${DEMOS_PAGE_URL}, each on its own page.

${demoListItems}`,
    `## Profiles and contact

${[...Object.values(socials), ...Object.values(sites)]
  .map(
    (profileLink) =>
      `- ${profileLink.label}: ${profileLink.url}${profileLink.description ? ` (${profileLink.description})` : ''}`
  )
  .join('\n')}`,
    `## About this website

- Built with Nuxt (Vue.js), prerendered as static HTML and hosted on Netlify.
- The home screen is a real-time 3D scene made with TresJS and Three.js (WebGPU renderer with TSL node materials): a first-person walk at night down a lane between two stands of wind-blown grass, with trees passing by, drifting mist, fireflies, a moon, a cloudy sky and fog. A spotlight follows the pointer, the camera sways with a walking gait, and depth of field and film grain are applied in post-processing.
- The scene adapts its detail to the visitor's GPU, and respects the reduced-motion preference: the scene stops animating, text animations are skipped and the footsteps sound is disabled.
- The home screen's text lives in two cards opened from the menu (About me, Experience), which also links to the Garden (${GARDEN_PAGE_URL}), the Demos (${DEMOS_PAGE_URL}) and ${sites.lab.label}; see ${site.url}/index.md for all of it in reading order.`,
    `## Frequently asked questions

${buildFaq(gardenEntries)
  .map(([question, answer]) => `### ${question}\n\n${answer}`)
  .join('\n\n')}`
  ])
