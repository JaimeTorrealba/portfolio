// Markdown twin of the home screen: every visible string in the order a visitor meets it,
// labelled with the element it belongs to, then the Garden Entries the hidden accessible
// layer lists. Served (and prerendered) by server/routes/index.md.ts and index.html.md.ts.

import { site, person, socials, sites, experiences } from '#shared/profile'
import { getGardenEntryResourceOrPageLink } from '#shared/gardenEntryEnglishText'
import {
  DEMOS_PAGE_URL,
  GARDEN_PAGE_URL,
  HOME_PAGE_URL,
  demosForPlainText,
  describeGardenEntry,
  joinPlainTextBlocks,
  toPlainTextSentence
} from './llmTextParts'
import type { EnglishGardenEntry } from './gardenEntries'

type Experience = (typeof experiences)[number]
type PlainTextDemo = (typeof demosForPlainText)[number]

const toNumberedGardenEntry = (gardenEntry: EnglishGardenEntry, index: number) =>
  `${index + 1}. **[${gardenEntry.title}](${getGardenEntryResourceOrPageLink(gardenEntry)})**: ${describeGardenEntry(gardenEntry)}`

const toNumberedExperience = (experience: Experience, index: number) =>
  `${index + 1}. **${experience.title}**: badge "${experience.role.toUpperCase()}", ${experience.period}. ${toPlainTextSentence(experience.description)}`

const buildGardenSection = (gardenEntries: EnglishGardenEntry[]) =>
  gardenEntries.length
    ? `## Garden

The Garden's Entries are not shown on the home screen; they are listed at [${GARDEN_PAGE_URL}](${GARDEN_PAGE_URL}). Each one is a Note (read on its own page in the Garden) or a link to work published elsewhere, with its title, its type and a one-line description.

${gardenEntries.map(toNumberedGardenEntry).join('\n')}`
    : null

const toNumberedDemo = (demo: PlainTextDemo, index: number) =>
  `${index + 1}. **[${demo.title}](${demo.url})**: ${toPlainTextSentence(demo.description)}`

const buildDemosSection = () => `## Demos

The demos are not shown on the home screen; they are listed at [${DEMOS_PAGE_URL}](${DEMOS_PAGE_URL}), each one a real-time 3D scene on its own page.

${demosForPlainText.map(toNumberedDemo).join('\n')}`

export const buildHomeMarkdown = (gardenEntries: EnglishGardenEntry[]) =>
  joinPlainTextBlocks([
    `---
title: ${site.title}
description: ${site.description}
url: ${HOME_PAGE_URL}
language: ${site.language}
---`,
    `# ${person.name}: ${person.jobTitle}`,
    `> Markdown version of ${HOME_PAGE_URL}, the portfolio of ${person.name}. It lists every piece of text on the home screen in reading order and explains what each element is. Full profile: ${site.url}/llms-full.txt.`,
    `## How the page works

The home screen is not a scrolling page. It is a full-screen, real-time 3D night scene: a first-person walk down a lane between tall grass, with trees passing by, mist, fireflies, a moon and a cloudy sky. A loading screen is shown while the scene loads. Then the menu appears at the bottom centre: two buttons, links to the Garden and the Demos, and an external link. Each button opens a glass card over the scene, and the card's close button (×, top-left corner) closes it and brings the menu back. A round gear button in the top-right corner opens a settings menu whose options fan out around it: an EN / ES switch for the reading language, and a sound button that plays or mutes a looping footsteps sound (left out when the visitor prefers reduced motion).`,
    `## Loading screen

A dark screen with a small emblem in the centre, surrounded by three rings of slowly rotating text:

- Inner ring: "Loading - Cargando - Caricando" ("loading" in English, Spanish and Italian)
- Middle ring: "Creative developer"
- Outer ring: "${person.name}"`,
    `## Menu

- **About me**: opens the About me card.
- **Garden**: goes to the Garden at [${GARDEN_PAGE_URL}](${GARDEN_PAGE_URL}) in the same tab: Jaime's notes and links to work published elsewhere.
- **Experience**: opens the Experience card (work history).
${Object.values(sites)
  .map(
    (ownSite) =>
      `- **${ownSite.label}** (external-link icon): opens [${ownSite.url}](${ownSite.url}) in a new tab. ${ownSite.description}`
  )
  .join('\n')}
- **Demos**: goes to the Demos at [${DEMOS_PAGE_URL}](${DEMOS_PAGE_URL}) in the same tab: Jaime's real-time 3D demos.
- Sound button (icon only): labelled "Unmute" while muted and "Mute" while the footsteps play.`,
    `## About me card

### ${person.name}

#### ${person.jobTitle}

${person.bio.join('\n\n')}

A handwritten "JT" signature sits in the corner (decorative). Below it, a row of icon links, each with a tooltip:

${Object.values(socials)
  .map(
    (social) =>
      `- [${social.label}](${social.url})${social.description ? `: ${social.description}` : ''}`
  )
  .join('\n')}`,
    buildGardenSection(gardenEntries),
    buildDemosSection(),
    `## Experience card

Title: **Experience**. Each entry shows the company logo, company name, period, a one-line description and a role badge. Most recent first.

${experiences.map(toNumberedExperience).join('\n')}`
  ])
