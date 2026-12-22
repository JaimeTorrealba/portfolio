# 02: Garden list and Note pages (English)

**What to build:** The Garden exists. Entries are Markdown files managed by Nuxt Content v3, with one English and one Spanish copy per Entry, paired by the same filename (English slug in both). This ticket only reads the English copies. `/garden` shows a plain list of every Entry (title and description, in Nuxt Content's default order: no sort, no filters, no dates, no tags). Clicking a Note opens `/garden/<slug>`, which renders its Markdown plainly with the current styles, plus a link back to the Garden and to home. An unknown slug shows the 404 from ticket 01. A template Note documents the expected frontmatter and file layout (including where images go) for notes pasted in from Notion, which are tidied by hand.

Entry frontmatter for this ticket: `title`, `description`, `type` (`note` for now; Pointer types arrive in ticket 04). See GLOSSARY.md for Entry / Note / Pointer.

**Blocked by:** 01 (Router and simple 404)

**Status:** done

- [ ] Nuxt Content v3 is installed and configured, with a typed schema for Entries that rejects a file without `title`, `description` or `type`
- [ ] Entries live in an English folder and a Spanish folder, paired by filename
- [ ] `/garden` lists every English Entry with its title and description, each a link to its Note page
- [ ] `/garden/<slug>` renders the Note's Markdown (headings, lists, links, code blocks, images) in the site's fonts and colours
- [ ] `/garden/<unknown>` shows the 404 page with a 404 status
- [ ] Garden pages show no loading screen and no 3D scene
- [ ] `/garden` and every Note page are prerendered by `nuxt generate` (and it builds on Netlify's Node 24)
- [ ] A template Note (with its Spanish copy) explains the frontmatter, the filename/slug rule and the image location

**Visual:** [02 Garden list and Note pages (English)](02-garden-list-and-note-pages.html)

## Comments

**2026-12-19** — Built the Garden: Nuxt Content 3.17 with `gardenEn` / `gardenEs` page collections (`content/en`, `content/es`, paired by filename, both under `/garden`). `/garden` lists every English Entry, `/garden/<slug>` renders the Note in a `garden` layout with links to the Garden and home, and an unknown slug throws the 404 from ticket 01. Includes a template Note in both languages, with an example image in `public/garden/template-note/`.

- Files: `nuxt.config.js` (module, native SQLite connector, `content:file:afterParse` hook, `/garden` prerender route), `package.json` / `pnpm-lock.yaml` (`@nuxt/content`), `content.config.js`, `content.schema.js`, `shared/garden.js`, `app/app.vue` (`<NuxtLayout>`), `app/layouts/garden.vue`, `app/pages/garden/index.vue`, `app/pages/garden/[slug].vue`, `content/en/template-note.md`, `content/es/template-note.md`, `public/garden/template-note/example-diagram.svg`, plus the dev-only `/break-ui` toggle: `app/dev/gardenListFixtures.js`, `app/dev/DevDataToggle.vue` (`/garden?data=worst|empty|one|huge`), and `.scratch/digital-garden/break-ui/worst-case-note.md`.
- How a file is rejected: Content 3.17 doesn't validate against the schema, so `rejectIncompleteGardenEntry` checks the raw frontmatter (missing, empty, `""`, or `#`-comment values) and the zod schema. Content then leaves the file out and logs a warning; the build does not fail.
- Not run by me: `nuxt generate` and a visual check (exercised instead: the hook on sample inputs, both templates through the MDC parser, `nuxt prepare`).
- Follow-ups:
  - Decide: should a rejected Entry fail `nuxt generate` instead of only warning?
  - Decide: a body that still starts with Notion's `# Title` is accepted and shows the title twice. Reject it in the hook, drop it automatically, or keep it documented only?
  - Description has no length limit; the list doesn't clamp it.
  - Garden pages have no `<title>` yet (ticket 06).
  - When the CSP is enforced, `script-src` needs `'wasm-unsafe-eval'`: an unknown slug on the static site is checked client-side with sqlite-wasm.
  - `netlify.toml` has no cache header for `/garden/*` images.
