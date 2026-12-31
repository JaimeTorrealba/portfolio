// Pieces shared by the plain-text versions of the site for LLMs and answer engines
// (llmsTxt.ts, llmsFullTxt.ts, homeMarkdown.ts). They are built from the same data as the
// page, so they cannot drift from it: the profile (shared/profile.ts), the English copy
// of every Garden Entry (content/en/) and the Demos (shared/demos.ts, English messages).
//
// Written about Jaime by name; the only first-person text is the bio, quoted as-is, and
// the Entries' own descriptions. Nitro auto-imports every export in server/utils/, so the
// names here are specific on purpose.

import { site, experiences } from '#shared/profile'
import {
  getGardenEntryResourceOrPageLink,
  getGardenEntryTypeLabel,
  getResourceLanguageSuffix
} from '#shared/gardenEntryEnglishText'
import { DEMOS_PAGE_PATH } from '#shared/demos'
import { getDemosInEnglish } from '#shared/demoEnglishText'
import type { EnglishGardenEntry } from './gardenEntries'

export const HOME_PAGE_URL = `${site.url}/`
export const GARDEN_PAGE_URL = `${site.url}/garden`
export const DEMOS_PAGE_URL = `${site.url}${DEMOS_PAGE_PATH}`

// Some descriptions end without a full stop.
export const toPlainTextSentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

// Blocks separated by a blank line, empty ones (a section with no Entries) left out.
export const joinPlainTextBlocks = (blocks: (string | null)[]) => `${blocks.filter(Boolean).join('\n\n')}\n`

export const currentExperiences = experiences.filter((experience) =>
  experience.period.endsWith('Present')
)

export const currentRolesText = currentExperiences
  .map((experience) => `${experience.role} at ${experience.title}`)
  .join(' and ')

// "Talk (in Spanish). Description."
export const describeGardenEntry = (gardenEntry: EnglishGardenEntry) =>
  `${getGardenEntryTypeLabel(gardenEntry)}${getResourceLanguageSuffix(gardenEntry)}. ${toPlainTextSentence(gardenEntry.description)}`

// "- [Title](link): Talk (in Spanish). Description."
const toGardenEntryListItem = (gardenEntry: EnglishGardenEntry) =>
  `- [${gardenEntry.title}](${getGardenEntryResourceOrPageLink(gardenEntry)}): ${describeGardenEntry(gardenEntry)}`

// Every demo, in list order, with its absolute URL.
export const demosForPlainText = getDemosInEnglish().map((demo) => ({
  ...demo,
  url: `${site.url}${demo.path}`
}))

// "- [Snow](https://…/demos/snow): Description."
export const demoListItems = demosForPlainText
  .map((demo) => `- [${demo.title}](${demo.url}): ${toPlainTextSentence(demo.description)}`)
  .join('\n')

// A "## Heading" section listing `gardenEntries`, or null (left out) when there are none.
export const toGardenEntrySection = (heading: string, gardenEntries: EnglishGardenEntry[]) =>
  gardenEntries.length
    ? `## ${heading}\n\n${gardenEntries.map(toGardenEntryListItem).join('\n')}`
    : null
