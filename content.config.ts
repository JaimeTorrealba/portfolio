import { defineCollection, defineContentConfig } from '@nuxt/content'
import { gardenEntrySchema } from './content.schema'
import { GARDEN_COLLECTIONS, type GardenLanguage } from './shared/garden'

// Every Entry has an English and a Spanish copy, paired by filename (the English slug in
// both): content/en/<slug>.md and content/es/<slug>.md. Both collections share the
// `/garden` prefix, so a copy's path is /garden/<slug> whichever language it is in.
const defineGardenCollection = (language: GardenLanguage) =>
  defineCollection({
    type: 'page',
    source: { include: `${language}/**/*.md`, prefix: '/garden' },
    schema: gardenEntrySchema,
  })

export default defineContentConfig({
  collections: {
    [GARDEN_COLLECTIONS.en]: defineGardenCollection('en'),
    [GARDEN_COLLECTIONS.es]: defineGardenCollection('es'),
  },
})
