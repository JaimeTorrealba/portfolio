import { queryCollection } from '@nuxt/content/server'
import { GARDEN_COLLECTIONS } from '#shared/garden'
import { GARDEN_ENTRY_TEXT_FIELDS } from '#shared/gardenEntryEnglishText'

// The English copy of every Garden Entry, Notes and Pointers, in the order /garden lists
// them (Nuxt Content's default). What llms.txt, llms-full.txt and the Markdown twin read.
export const findEnglishGardenEntries = (event) =>
  queryCollection(event, GARDEN_COLLECTIONS.en)
    .select(...GARDEN_ENTRY_TEXT_FIELDS)
    .all()
