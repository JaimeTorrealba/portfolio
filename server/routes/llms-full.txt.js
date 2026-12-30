import { buildLlmsFullTxt } from '../utils/llmsFullTxt.js'
import { findEnglishGardenEntries } from '../utils/gardenEntries.js'

export default defineEventHandler(async (event) => {
  const gardenEntries = await findEnglishGardenEntries(event)
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return buildLlmsFullTxt(gardenEntries)
})
