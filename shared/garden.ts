// The Garden's vocabulary (GLOSSARY.md), shared by the Entry schema (content.schema.ts)
// and the pages. Plain data, so the pages can import it without pulling in the schema
// and Nuxt Content's build-time code.

// The Nuxt Content collection that holds each language's copy of every Entry.
export const GARDEN_COLLECTIONS = { en: 'gardenEn', es: 'gardenEs' } as const

export type GardenLanguage = keyof typeof GARDEN_COLLECTIONS
export type GardenCollectionName = (typeof GARDEN_COLLECTIONS)[GardenLanguage]

const GARDEN_LANGUAGES = Object.keys(GARDEN_COLLECTIONS) as GardenLanguage[]

// The language of the copies a collection holds: 'gardenEs' → 'es'.
export const findLanguageByCollectionName = (collectionName: string) =>
  GARDEN_LANGUAGES.find((language) => GARDEN_COLLECTIONS[language] === collectionName)

// Every Entry has exactly two copies: the other one of 'en' is 'es', and the reverse.
export const findOtherCopyLanguage = (language: GardenLanguage) =>
  GARDEN_LANGUAGES.find((copyLanguage) => copyLanguage !== language)

// Every Entry has its own page. A Note's is its text; every other type is a Pointer, whose
// page describes a Resource published elsewhere and links out to it.
export const ENTRY_TYPES = ['note', 'post', 'talk', 'podcast', 'other'] as const
export type EntryType = (typeof ENTRY_TYPES)[number]

// What an Other is: its Kind.
export const OTHER_KINDS = ['course', 'oss'] as const
export type OtherKind = (typeof OTHER_KINDS)[number]

// The one language a Resource exists in; English unless an Entry says otherwise.
export const RESOURCE_LANGUAGES = ['en', 'es'] as const
export type ResourceLanguage = (typeof RESOURCE_LANGUAGES)[number]
export const DEFAULT_RESOURCE_LANGUAGE: ResourceLanguage = 'en'

// The fields every helper below reads. Nuxt Content's generated collection items, and the
// narrower `select()`ed ones, all fit it.
export interface GardenEntryFields {
  path: string
  type: EntryType | string
  kind?: OtherKind | string
  resourceLang?: ResourceLanguage | string
  // A Pointer's Resource URL; Notes have none.
  url?: string
}

export const isPointer = (gardenEntry: Pick<GardenEntryFields, 'type'>) => gardenEntry.type !== 'note'

export const isNote = (gardenEntry: Pick<GardenEntryFields, 'type'>) => !isPointer(gardenEntry)

export const isOther = (gardenEntry: GardenEntryFields) => gardenEntry.type === 'other'

export const isOtherOfKind = (kind: OtherKind) => (gardenEntry: GardenEntryFields) =>
  isOther(gardenEntry) && gardenEntry.kind === kind

export const isTalkPodcastOrPost = (gardenEntry: GardenEntryFields) =>
  ['talk', 'podcast', 'post'].includes(gardenEntry.type)

// A Pointer says so when its Resource is not in the language the visitor is reading.
export const isResourceInOtherLanguage = (gardenEntry: GardenEntryFields, readingLanguage: string) =>
  isPointer(gardenEntry) && gardenEntry.resourceLang !== readingLanguage

// The `lang` of an Entry's title. A Pointer keeps its Resource's own, untranslated title, so
// when the Resource is in the other language the title says so, and screen readers voice
// and hyphenate it in that language. Undefined (the page's language) otherwise.
// Decided 2026-12-31 (decisions.md), replacing the 2026-12-29 "no".
export const getGardenEntryTitleLang = (gardenEntry: GardenEntryFields, readingLanguage: string) =>
  isResourceInOtherLanguage(gardenEntry, readingLanguage) ? gardenEntry.resourceLang : undefined

// An Other is labelled by its Kind; every other Pointer by its type. The label itself is
// in the i18n messages (i18n/messages/, garden.pointerBadges), per Reading language.
export const getPointerBadgeKey = (pointer: GardenEntryFields) =>
  pointer.type === 'other' ? pointer.kind : pointer.type

export type EntriesByLanguage<Entry> = Record<GardenLanguage, Entry>

// Runs `queryCopy` against each language's collection and returns the results keyed by
// language: { en, es }. Pages fetch every copy up front, so switching the Reading language
// needs no query.
export const queryEveryLanguageCopy = async <Result>(
  queryCopy: (collection: GardenCollectionName) => Promise<Result>
): Promise<EntriesByLanguage<Result>> =>
  Object.fromEntries(
    await Promise.all(
      GARDEN_LANGUAGES.map(async (language) => [
        language,
        await queryCopy(GARDEN_COLLECTIONS[language])
      ])
    )
  ) as EntriesByLanguage<Result>

// The English list, with each Entry swapped for its copy in the Reading language. English
// sets the order, and an Entry with no copy in that language keeps its English one.
export const getEntriesInReadingLanguage = <Entry extends GardenEntryFields>(
  entriesByLanguage: EntriesByLanguage<Entry[]>,
  readingLanguage: GardenLanguage
) => {
  const copiesByPath = new Map(entriesByLanguage[readingLanguage].map((copy) => [copy.path, copy]))
  return entriesByLanguage.en.map((englishCopy) => copiesByPath.get(englishCopy.path) ?? englishCopy)
}
