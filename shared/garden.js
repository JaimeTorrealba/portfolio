// The Garden's vocabulary (GLOSSARY.md), shared by the Entry schema (content.schema.js)
// and the pages. Plain data, so the pages can import it without pulling in the schema
// and Nuxt Content's build-time code.

// The Nuxt Content collection that holds each language's copy of every Entry.
export const GARDEN_COLLECTIONS = { en: 'gardenEn', es: 'gardenEs' }

// The language of the copies a collection holds: 'gardenEs' → 'es'.
export const findLanguageByCollectionName = (collectionName) =>
  Object.keys(GARDEN_COLLECTIONS).find(
    (language) => GARDEN_COLLECTIONS[language] === collectionName
  )

// Every Entry has exactly two copies: the other one of 'en' is 'es', and the reverse.
export const findOtherCopyLanguage = (language) =>
  Object.keys(GARDEN_COLLECTIONS).find((copyLanguage) => copyLanguage !== language)

// Every Entry has its own page. A Note's is its text; every other type is a Pointer, whose
// page describes a Resource published elsewhere and links out to it.
export const ENTRY_TYPES = ['note', 'post', 'talk', 'podcast', 'other']

// What an Other is: its Kind.
export const OTHER_KINDS = ['course', 'oss']

// The one language a Resource exists in; English unless an Entry says otherwise.
export const RESOURCE_LANGUAGES = ['en', 'es']
export const DEFAULT_RESOURCE_LANGUAGE = 'en'

export const isPointer = (gardenEntry) => gardenEntry.type !== 'note'

export const isNote = (gardenEntry) => !isPointer(gardenEntry)

export const isOther = (gardenEntry) => gardenEntry.type === 'other'

export const isOtherOfKind = (kind) => (gardenEntry) =>
  isOther(gardenEntry) && gardenEntry.kind === kind

export const isTalkPodcastOrPost = (gardenEntry) =>
  ['talk', 'podcast', 'post'].includes(gardenEntry.type)

// A Pointer says so when its Resource is not in the language the visitor is reading.
export const isResourceInOtherLanguage = (gardenEntry, readingLanguage) =>
  isPointer(gardenEntry) && gardenEntry.resourceLang !== readingLanguage

// An Other is labelled by its Kind; every other Pointer by its type. The label itself is
// in the i18n messages (i18n/messages/, garden.pointerBadges), per Reading language.
export const getPointerBadgeKey = (pointer) =>
  pointer.type === 'other' ? pointer.kind : pointer.type

// Runs `queryCopy` against each language's collection and returns the results keyed by
// language: { en, es }. Pages fetch every copy up front, so switching the Reading language
// needs no query.
export const queryEveryLanguageCopy = async (queryCopy) =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(GARDEN_COLLECTIONS).map(async ([language, collection]) => [
        language,
        await queryCopy(collection)
      ])
    )
  )

// The English list, with each Entry swapped for its copy in the Reading language. English
// sets the order, and an Entry with no copy in that language keeps its English one.
export const getEntriesInReadingLanguage = (entriesByLanguage, readingLanguage) => {
  const copiesByPath = new Map(entriesByLanguage[readingLanguage].map((copy) => [copy.path, copy]))
  return entriesByLanguage.en.map(
    (englishCopy) => copiesByPath.get(englishCopy.path) ?? englishCopy
  )
}
