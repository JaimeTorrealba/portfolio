# 02: Garden list and Note pages (English)

**What to build:** The Garden exists. Entries are Markdown files managed by Nuxt Content v3, with one English and one Spanish copy per Entry, paired by the same filename (English slug in both). This ticket only reads the English copies. `/garden` shows a plain list of every Entry (title and description, in Nuxt Content's default order: no sort, no filters, no dates, no tags). Clicking a Note opens `/garden/<slug>`, which renders its Markdown plainly with the current styles, plus a link back to the Garden and to home. An unknown slug shows the 404 from ticket 01. A template Note documents the expected frontmatter and file layout (including where images go) for notes pasted in from Notion, which are tidied by hand.

Entry frontmatter for this ticket: `title`, `description`, `type` (`note` for now; Pointer types arrive in ticket 04). See GLOSSARY.md for Entry / Note / Pointer.

**Blocked by:** 01 (Router and simple 404)

**Status:** ready-for-agent

- [ ] Nuxt Content v3 is installed and configured, with a typed schema for Entries that rejects a file without `title`, `description` or `type`
- [ ] Entries live in an English folder and a Spanish folder, paired by filename
- [ ] `/garden` lists every English Entry with its title and description, each a link to its Note page
- [ ] `/garden/<slug>` renders the Note's Markdown (headings, lists, links, code blocks, images) in the site's fonts and colours
- [ ] `/garden/<unknown>` shows the 404 page with a 404 status
- [ ] Garden pages show no loading screen and no 3D scene
- [ ] `/garden` and every Note page are prerendered by `nuxt generate` (and it builds on Netlify's Node 24)
- [ ] A template Note (with its Spanish copy) explains the frontmatter, the filename/slug rule and the image location

**Visual:** [02 Garden list and Note pages (English)](02-garden-list-and-note-pages.html)
