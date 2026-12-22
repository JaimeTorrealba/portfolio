import { z } from '@nuxt/content'
import {
  ENTRY_TYPES,
  GARDEN_COLLECTIONS,
  OTHER_KINDS,
  RESOURCE_LANGUAGES,
  isPointer,
} from './shared/garden.js'

// The Garden's Entry schema, shared by content.config.js (the collections) and
// nuxt.config.js (the check below). Kept apart from content.config.js because
// nuxt.config.js loads before Nuxt Content sets up zod, and defineCollection fails then.
// See GLOSSARY.md for Entry / Note / Pointer, and content/en/template-note.md for the
// expected file shape.

// A Note needs title, description and type. A Pointer also needs the `url` of its
// Resource, an Other also its `kind`, and `resourceLang` is English unless set.
const gardenEntryFields = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(ENTRY_TYPES),
  kind: z.enum(OTHER_KINDS).optional(),
  url: z.string().url().optional(),
  resourceLang: z.enum(RESOURCE_LANGUAGES).default('en'),
})

const requirePointerFields = (gardenEntry, schemaContext) => {
  if (isPointer(gardenEntry) && !gardenEntry.url) {
    schemaContext.addIssue({ code: 'custom', path: ['url'], message: 'Required for every Pointer' })
  }
  if (gardenEntry.type === 'other' && !gardenEntry.kind) {
    schemaContext.addIssue({ code: 'custom', path: ['kind'], message: 'Required when type is other' })
  }
}

export const gardenEntrySchema = gardenEntryFields.superRefine(requirePointerFields)

// Checked in the raw frontmatter: Nuxt Content invents a title or description when they
// are missing. The conditional fields have no fallback, so the schema catches those.
const REQUIRED_FRONTMATTER_FIELDS = ['title', 'description', 'type']

// Nuxt Content already turns CRLF into LF before the hook; the BOM and \r? are for
// files pasted in from other editors.
const readFrontmatter = (fileBody) =>
  fileBody.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''

// A field counts as present when its line has a value. `title: #1 lesson` is a YAML
// comment and `title: ""` is empty: both would let Nuxt Content swap in the first
// heading or the filename, so they count as missing too.
const findMissingFrontmatterFields = (fileBody) => {
  const frontmatter = readFrontmatter(fileBody)
  return REQUIRED_FRONTMATTER_FIELDS.filter(
    (field) => !new RegExp(`^${field}:[ \\t]*(?!#|""|'')\\S`, 'm').test(frontmatter)
  )
}

const describeSchemaIssues = (issues) =>
  issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')

// Nuxt Content fills a missing title or description from the first heading, the first
// paragraph or the filename, and does not validate files against the schema. This runs
// on the `content:file:afterParse` hook (nuxt.config.js) and throws for an Entry whose
// frontmatter is incomplete or wrong; Nuxt Content then leaves that file out and logs
// `"<file>" is ignored because parsing is failed` with the reason.
export const rejectIncompleteGardenEntry = ({ file, content, collection }) => {
  if (!Object.values(GARDEN_COLLECTIONS).includes(collection.name)) return
  const missingFields = findMissingFrontmatterFields(file.body)
  if (missingFields.length) {
    throw new Error(`Garden Entry frontmatter is missing: ${missingFields.join(', ')}`)
  }
  const schemaCheck = gardenEntrySchema.safeParse(content)
  if (!schemaCheck.success) {
    throw new Error(`Garden Entry frontmatter is invalid: ${describeSchemaIssues(schemaCheck.error.issues)}`)
  }
}
