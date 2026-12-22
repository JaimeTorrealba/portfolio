import { defineCollection, defineContentConfig } from '@nuxt/content'
import { gardenEntrySchema } from './content.schema.js'
import { GARDEN_COLLECTIONS } from './shared/garden.js'

// Every Entry has an English and a Spanish copy, paired by filename (the English slug in
// both): content/en/<slug>.md and content/es/<slug>.md. Both collections share the
// `/garden` prefix, so a copy's path is /garden/<slug> whichever language it is in.
const defineGardenCollection = (language) =>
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
