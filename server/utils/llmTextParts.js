// Pieces shared by the plain-text versions of the site for LLMs and answer engines
// (llmsTxt.js, llmsFullTxt.js, homeMarkdown.js). They are built from the same data as the
// page, so they cannot drift from it: the profile (shared/profile.js) and the English copy
// of every Garden Entry (content/en/).
//
// Written about Jaime by name; the only first-person text is the bio, quoted as-is, and
// the Entries' own descriptions. Nitro auto-imports every export in server/utils/, so the
// names here are specific on purpose.

import { site, experiences } from '#shared/profile'
import {
  getGardenEntryLink,
  getGardenEntryTypeLabel,
  getResourceLanguageSuffix
} from '#shared/gardenEntryEnglishText'

export const HOME_PAGE_URL = `${site.url}/`
export const GARDEN_PAGE_URL = `${site.url}/garden`

// Some descriptions end without a full stop.
export const toPlainTextSentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`)

// Blocks separated by a blank line, empty ones (a section with no Entries) left out.
export const joinPlainTextBlocks = (blocks) => `${blocks.filter(Boolean).join('\n\n')}\n`

export const currentExperiences = experiences.filter((experience) =>
  experience.period.endsWith('Present')
)

export const currentRolesText = currentExperiences
  .map((experience) => `${experience.role} at ${experience.title}`)
  .join(' and ')

// "Talk (in Spanish). Description."
export const describeGardenEntry = (gardenEntry) =>
  `${getGardenEntryTypeLabel(gardenEntry)}${getResourceLanguageSuffix(gardenEntry)}. ${toPlainTextSentence(gardenEntry.description)}`

// "- [Title](link): Talk (in Spanish). Description."
const toGardenEntryListItem = (gardenEntry) =>
  `- [${gardenEntry.title}](${getGardenEntryLink(gardenEntry)}): ${describeGardenEntry(gardenEntry)}`

// A "## Heading" section listing `gardenEntries`, or null (left out) when there are none.
export const toGardenEntrySection = (heading, gardenEntries) =>
  gardenEntries.length
    ? `## ${heading}\n\n${gardenEntries.map(toGardenEntryListItem).join('\n')}`
    : null
