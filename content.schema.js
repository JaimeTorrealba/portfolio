import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from '@nuxt/content'
import {
  DEFAULT_RESOURCE_LANGUAGE,
  ENTRY_TYPES,
  GARDEN_COLLECTIONS,
  OTHER_KINDS,
  RESOURCE_LANGUAGES,
  findLanguageByCollectionName,
  findOtherCopyLanguage,
  isPointer,
} from './shared/garden.js'

// The Garden's Entry schema, shared by content.config.js (the collections) and
// nuxt.config.js (the check below). Kept apart from content.config.js because
// nuxt.config.js loads before Nuxt Content sets up zod, and defineCollection fails then.
// See GLOSSARY.md for Entry / Note / Pointer, and docs/garden-authoring.md for the
// expected file shape.

// A link on a Pointer's page: a Platform or one of its Creator's accounts.
const pointerPageLink = z.object({
  label: z.string().min(1),
  url: z.string().url(),
})

// A Note needs title, description and type. A Pointer also needs the `url` of its
// Resource and its cover `image` with `imageAlt`, an Other also its `kind`, and
// `resourceLang` is English unless set. `platforms` and `creator` are optional.
const gardenEntryFields = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(ENTRY_TYPES),
  kind: z.enum(OTHER_KINDS).optional(),
  url: z.string().url().optional(),
  resourceLang: z.enum(RESOURCE_LANGUAGES).default(DEFAULT_RESOURCE_LANGUAGE),
  image: z.string().startsWith('/garden/').optional(),
  imageAlt: z.string().min(1).optional(),
  platforms: z.array(pointerPageLink).optional(),
  creator: z.object({ name: z.string().min(1), links: z.array(pointerPageLink).min(1) }).optional(),
})

const POINTER_REQUIRED_FIELDS = ['url', 'image', 'imageAlt']

const requirePointerFields = (gardenEntry, schemaContext) => {
  if (isPointer(gardenEntry)) {
    POINTER_REQUIRED_FIELDS.filter((field) => !gardenEntry[field]).forEach((field) =>
      schemaContext.addIssue({ code: 'custom', path: [field], message: 'Required for every Pointer' })
    )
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

// What both copies of an Entry share; only the title, the description, the image's alt
// text and the body are translated.
const SHARED_COPY_FIELDS = ['type', 'kind', 'url', 'resourceLang', 'image']

// The shared fields that are lists, compared as the raw text of their block.
const SHARED_COPY_BLOCKS = ['platforms', 'creator']

// The value on a top-level `field: value` line, without a trailing ` # comment` or the
// quotes around it. Enough for the shared fields (enums, a language code and a URL, none
// with spaces), so the check needs no YAML parser of its own. Undefined when the field is
// missing or empty.
const readFrontmatterScalar = (frontmatter, field) => {
  const lineValue = frontmatter.match(new RegExp(`^${field}:[ \\t]*(.*)$`, 'm'))?.[1]
  const uncommentedValue = lineValue?.replace(/(^|\s+)#.*$/, '').trim()
  return uncommentedValue?.replace(/^(["'])(.*)\1$/, '$2') || undefined
}

// The shared fields as the schema would read them: an unset `resourceLang` is English.
const readSharedCopyFields = (fileBody) => {
  const frontmatter = readFrontmatter(fileBody)
  const sharedCopyFields = Object.fromEntries(
    SHARED_COPY_FIELDS.map((field) => [field, readFrontmatterScalar(frontmatter, field)])
  )
  return { ...sharedCopyFields, resourceLang: sharedCopyFields.resourceLang ?? DEFAULT_RESOURCE_LANGUAGE }
}

// The text of a top-level `field:` and the lines under it (indented, or list items starting
// with `- `), up to the next top-level field. Empty when the field is missing.
const readFrontmatterBlock = (frontmatter, field) =>
  frontmatter.match(new RegExp(`^${field}:.*(?:\\r?\\n(?:[ \\t]+|-[ \\t]).*)*`, 'm'))?.[0].trimEnd() ?? ''

const findDisagreeingBlocks = (fileBody, otherCopyBody) => {
  const [frontmatter, otherFrontmatter] = [fileBody, otherCopyBody].map(readFrontmatter)
  return SHARED_COPY_BLOCKS.filter(
    (field) => readFrontmatterBlock(frontmatter, field) !== readFrontmatterBlock(otherFrontmatter, field)
  )
}

// content/en/<slug>.md ↔ content/es/<slug>.md: the copies are paired by filename.
const findOtherCopyPath = (filePath, language) => {
  const languageFolder = new RegExp(`([\\\\/]content[\\\\/])${language}(?=[\\\\/])`)
  return languageFolder.test(filePath)
    ? filePath.replace(languageFolder, `$1${findOtherCopyLanguage(language)}`)
    : null
}

// "content/es/<slug>.md", for the error message.
const toContentRelativePath = (filePath) => filePath.slice(filePath.search(/[\\/]content[\\/]/) + 1)

const rejectMissingOtherCopy = (otherCopyPath) => {
  if (!existsSync(otherCopyPath)) {
    throw new Error(`Garden Entry has no other copy: add ${toContentRelativePath(otherCopyPath)}`)
  }
}

// The Resource-language note reads `resourceLang` from each copy, so copies that
// disagree would be right in one language and wrong in the other. The same goes for the
// image and the links on a Pointer's page.
const rejectDisagreeingCopies = (file, gardenEntry, otherCopyPath) => {
  const otherCopyBody = readFileSync(otherCopyPath, 'utf8')
  const otherCopyFields = readSharedCopyFields(otherCopyBody)
  const disagreeingFields = [
    ...SHARED_COPY_FIELDS.filter((field) => gardenEntry[field] !== otherCopyFields[field]),
    ...findDisagreeingBlocks(file.body, otherCopyBody),
  ]
  if (disagreeingFields.length) {
    throw new Error(`Garden Entry's copies disagree on: ${disagreeingFields.join(', ')}`)
  }
}

// Every Entry needs both copies, agreeing on the shared fields. Each copy is checked
// against the other's file on disk when Nuxt Content parses it. Nuxt Content only
// re-parses a file whose own text changed, so a local build can miss a problem caused by
// editing or deleting the other copy; a build without the `.data` cache checks them all.
const rejectUnpairedOrDisagreeingCopies = (file, collectionName, gardenEntry) => {
  const language = findLanguageByCollectionName(collectionName)
  const otherCopyPath = file.path && findOtherCopyPath(file.path, language)
  if (!otherCopyPath) return
  rejectMissingOtherCopy(otherCopyPath)
  rejectDisagreeingCopies(file, gardenEntry, otherCopyPath)
}

// A Pointer's `image` is a path under public/ (`/garden/<slug>/cover.webp` is
// public/garden/<slug>/cover.webp); a typo would show a broken image on its page.
const rejectMissingImageFile = (file, gardenEntry) => {
  const contentFolderIndex = file.path?.search(/[\\/]content[\\/]/) ?? -1
  if (!gardenEntry.image || contentFolderIndex < 0) return
  const imagePath = join(file.path.slice(0, contentFolderIndex), 'public', gardenEntry.image)
  if (!existsSync(imagePath)) {
    throw new Error(`Garden Entry's image is missing: add public${gardenEntry.image}`)
  }
}

const describeSchemaIssues = (issues) =>
  issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')

// Nuxt Content fills a missing title or description from the first heading, the first
// paragraph or the filename, and does not validate files against the schema. This runs
// on the `content:file:afterParse` hook (nuxt.config.js) and throws for an Entry copy
// whose frontmatter is incomplete or wrong, whose image file is missing, or whose other
// copy is missing or disagrees.
// Nuxt Content then leaves that file out and logs `"<file>" is ignored because parsing is
// failed` with the reason.
export const rejectInvalidGardenEntry = ({ file, content, collection }) => {
  if (!Object.values(GARDEN_COLLECTIONS).includes(collection.name)) return
  const missingFields = findMissingFrontmatterFields(file.body)
  if (missingFields.length) {
    throw new Error(`Garden Entry frontmatter is missing: ${missingFields.join(', ')}`)
  }
  const schemaCheck = gardenEntrySchema.safeParse(content)
  if (!schemaCheck.success) {
    throw new Error(`Garden Entry frontmatter is invalid: ${describeSchemaIssues(schemaCheck.error.issues)}`)
  }
  rejectMissingImageFile(file, schemaCheck.data)
  rejectUnpairedOrDisagreeingCopies(file, collection.name, schemaCheck.data)
}
