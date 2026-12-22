// The Garden's vocabulary (GLOSSARY.md), shared by the Entry schema (content.schema.js)
// and the pages. Plain data, so the pages can import it without pulling in the schema
// and Nuxt Content's build-time code.

// The Nuxt Content collection that holds each language's copy of every Entry.
export const GARDEN_COLLECTIONS = { en: 'gardenEn', es: 'gardenEs' }

// A Note is read on its own page; every other type is a Pointer to a Resource elsewhere.
export const ENTRY_TYPES = ['note', 'post', 'talk', 'podcast', 'other']

// What an Other is: its Kind.
export const OTHER_KINDS = ['course', 'oss']

// The one language a Resource exists in.
export const RESOURCE_LANGUAGES = ['en', 'es']

const POINTER_BADGE_LABELS = {
  post: 'Post',
  talk: 'Talk',
  podcast: 'Podcast',
  course: 'Course',
  oss: 'Open source',
}

export const isPointer = (gardenEntry) => gardenEntry.type !== 'note'

// An Other is labelled by its Kind; every other Pointer by its type.
export const getPointerBadgeLabel = (pointer) =>
  POINTER_BADGE_LABELS[pointer.type === 'other' ? pointer.kind : pointer.type]
