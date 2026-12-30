// How the plain-text surfaces describe a Garden Entry: llms.txt, llms-full.txt, the
// Markdown twin of the home page (server/utils/). They are always in English and read the
// English copy of every Entry: only English is indexed
// (docs/adr/0001-garden-language-chosen-client-side.md). The hidden accessible layer
// (AccessibleContent.vue) follows the Reading language instead, with the same fields.

import { site } from './profile.js'
import englishMessages from '../i18n/messages/en.js'
import { getPointerBadgeKey, isPointer, isResourceInOtherLanguage } from './garden.js'

// The fields every plain-text surface reads, for Nuxt Content's `.select()`.
export const GARDEN_ENTRY_TEXT_FIELDS = [
  'path',
  'title',
  'description',
  'type',
  'kind',
  'url',
  'resourceLang'
]

export const RESOURCE_LANGUAGE_NAMES = { en: 'English', es: 'Spanish' }

// Every Entry, Note or Pointer, links to its own page in the Garden; a Pointer's page
// links out to its Resource.
export const getGardenEntryLink = (gardenEntry) => `${site.url}${gardenEntry.path}`

// "Note", or the Pointer's badge as the English Garden list shows it (Talk, Course…).
export const getGardenEntryTypeLabel = (gardenEntry) =>
  isPointer(gardenEntry)
    ? englishMessages.garden.pointerBadges[getPointerBadgeKey(gardenEntry)]
    : 'Note'

// " (in Spanish)" for a Pointer whose Resource is not in English, otherwise empty.
export const getResourceLanguageSuffix = (gardenEntry) =>
  isResourceInOtherLanguage(gardenEntry, 'en')
    ? ` (in ${RESOURCE_LANGUAGE_NAMES[gardenEntry.resourceLang]})`
    : ''

// The `lang` of a Pointer's title: the Resource's own title, untranslated, so it is in the
// Resource language. Undefined when that is English, the language of the page.
export const getGardenEntryTitleLang = (gardenEntry) =>
  isResourceInOtherLanguage(gardenEntry, 'en') ? gardenEntry.resourceLang : undefined
