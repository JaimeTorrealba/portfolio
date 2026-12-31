import { buildLlmsFullTxt } from '../utils/llmsFullTxt'
import { findEnglishGardenEntries } from '../utils/gardenEntries'

export default defineEventHandler(async (event) => {
  const gardenEntries = await findEnglishGardenEntries(event)
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return buildLlmsFullTxt(gardenEntries)
})
