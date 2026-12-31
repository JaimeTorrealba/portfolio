// How the plain-text surfaces describe a Garden Entry: llms.txt, llms-full.txt, the
// Markdown twin of the home page (server/utils/). They are always in English and read the
// English copy of every Entry: only English is indexed
// (docs/adr/0001-garden-language-chosen-client-side.md). The hidden accessible layer
// (AccessibleContent.vue) follows the Reading language instead, with the same fields.

import { site } from './profile'
import englishMessages from '~~/i18n/messages/en'
import {
  getPointerBadgeKey,
  isPointer,
  isResourceInOtherLanguage,
  type GardenEntryFields
} from './garden'

// The fields every plain-text surface reads, for Nuxt Content's `.select()`.
export const GARDEN_ENTRY_TEXT_FIELDS = [
  'path',
  'title',
  'description',
  'type',
  'kind',
  'url',
  'resourceLang'
] as const

export const RESOURCE_LANGUAGE_NAMES: Record<string, string> = { en: 'English', es: 'Spanish' }

// Every Entry, Note or Pointer, links to its own page in the Garden; a Pointer's page
// links out to its Resource.
export const getGardenEntryLink = (gardenEntry: GardenEntryFields) => `${site.url}${gardenEntry.path}`

// Where llms.txt and /index.md send a reader: a Pointer straight to its Resource (ticket 09,
// confirmed 2026-12-31), a Note to its Garden page. llms-full.txt lists both for a Pointer.
export const getGardenEntryResourceOrPageLink = (gardenEntry: GardenEntryFields) =>
  isPointer(gardenEntry) && gardenEntry.url ? gardenEntry.url : getGardenEntryLink(gardenEntry)

// "Note", or the Pointer's badge as the English Garden list shows it (Talk, Course…).
export const getGardenEntryTypeLabel = (gardenEntry: GardenEntryFields) =>
  isPointer(gardenEntry)
    ? englishMessages.garden.pointerBadges[
        getPointerBadgeKey(gardenEntry) as keyof typeof englishMessages.garden.pointerBadges
      ]
    : 'Note'

// " (in Spanish)" for a Pointer whose Resource is not in English, otherwise empty.
export const getResourceLanguageSuffix = (gardenEntry: GardenEntryFields) =>
  isResourceInOtherLanguage(gardenEntry, 'en')
    ? ` (in ${RESOURCE_LANGUAGE_NAMES[gardenEntry.resourceLang ?? 'en']})`
    : ''
