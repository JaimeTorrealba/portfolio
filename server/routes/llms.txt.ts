import { buildLlmsTxt } from '../utils/llmsTxt'
import { findEnglishGardenEntries } from '../utils/gardenEntries'

// https://llmstxt.org — prerendered to a static file (see nitro.prerender in nuxt.config.ts).
export default defineEventHandler(async (event) => {
  const gardenEntries = await findEnglishGardenEntries(event)
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return buildLlmsTxt(gardenEntries)
})
