import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'
import { GARDEN_COLLECTIONS } from '#shared/garden'
import { GARDEN_ENTRY_TEXT_FIELDS } from '#shared/gardenEntryEnglishText'

// The English copy of every Garden Entry, Notes and Pointers, in the order /garden lists
// them (Nuxt Content's default). What llms.txt, llms-full.txt and the Markdown twin read.
export const findEnglishGardenEntries = (event: H3Event) =>
  queryCollection(event, GARDEN_COLLECTIONS.en)
    .select(...GARDEN_ENTRY_TEXT_FIELDS)
    .all()

// One English Entry as the plain-text surfaces read it.
export type EnglishGardenEntry = Awaited<ReturnType<typeof findEnglishGardenEntries>>[number]
