import { buildHomeMarkdown } from '../utils/homeMarkdown.js'
import { findEnglishGardenEntries } from '../utils/gardenEntries.js'

// The home screen as Markdown. Linked from <head> as rel="alternate" type="text/markdown".
export default defineEventHandler(async (event) => {
  const gardenEntries = await findEnglishGardenEntries(event)
  setHeader(event, 'content-type', 'text/markdown; charset=utf-8')
  return buildHomeMarkdown(gardenEntries)
})
