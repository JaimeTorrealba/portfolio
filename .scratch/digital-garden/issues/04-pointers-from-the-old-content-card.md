# 04: Pointers from the old Content card

**What to build:** Every item that used to be on the Content card (three talks, two podcasts, the course and two OSS packages) becomes a Pointer Entry in the Garden, with an English and a Spanish copy. A Pointer has a type (Post, Talk, Podcast, Other), a Kind when it is an Other (Course or Open source), the URL of its Resource, and the Resource language (English unless set). In the `/garden` list, a Pointer shows a badge with its type (or its Kind, for Others) and opens the Resource in a new tab; it has no page of its own (`/garden/<pointer-slug>` is a 404). The Spanish copies are drafted from the English text and handed to Jaime for review. The profile data keeps its own copy until ticket 09.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** done

- [ ] The Entry schema accepts `type` note | post | talk | podcast | other, `kind` course | oss (required only for other), `url` (required for every Pointer) and `resourceLang` en | es (default en)
- [ ] All 8 items from the Content card exist as Pointers, English and Spanish copies, with their URLs and Resource languages (the course and the My Typeof Radio podcast are Spanish)
- [ ] In the list, Pointers show their badge ("Talk", "Podcast", "Post", "Course", "Open source") and open their Resource in a new tab with `rel="noopener noreferrer"` and a screen-reader "(opens in a new tab)" hint
- [ ] Notes still open their own page; Pointers have no page
- [ ] The Spanish drafts are listed in the hand-off for Jaime to review

**Visual:** [04 Pointers from the old Content card](04-pointers-from-the-old-content-card.html)

## Comments

**2026-12-22** — The 8 Content card items are Pointer Entries (English + Spanish copies). The schema takes `type` note | post | talk | podcast | other, `kind` course | oss (required for other), `url` (required for every Pointer) and `resourceLang` en | es (default en). In `/garden` a Pointer shows its badge and opens its Resource in a new tab; `/garden/<pointer-slug>` is a 404.

- Files: `shared/garden.js` (Entry types, Kinds, Resource languages, `isPointer`, `getPointerBadgeLabel`), `content.schema.js`, `app/components/garden/GardenListEntry.vue` (new), `app/pages/garden/index.vue`, `app/pages/garden/[slug].vue`, `app/dev/gardenListFixtures.js`, `content/{en,es}/` (8 Pointer files each, plus a "Pointers" section in `template-note.md`).
- Checked: all 18 files parse and pass the check; the en/es pairs share type/kind/url/resourceLang; `nuxt prepare` generates the new columns. No visual check, no generate.
- Spanish drafts for Jaime to review (`content/es/`): `tresjs-3d-javascript`, `stack-overflow-podcast-3d-games`, `creating-immersive-experiences-in-the-browser`, `3d-with-vue-and-threejs`, `threejs-from-zero-course`, `three-scatter`, `three-double-texture-material`, `my-typeof-radio-podcast`. Titles are left as the Resources' own titles (untranslated); only descriptions are in Spanish.
- Follow-ups:
  - The English descriptions of the course and the My Typeof Radio podcast no longer say "in Spanish": ticket 05 shows the Resource-language note. Until 05 ships, nothing on the English list says those two are Spanish.
  - The list is in filename order (Content's default), so `3d-with-vue-and-threejs` comes first and the template Note sits among the Pointers.
  - The ↗ icon can wrap onto its own line under a long title.
  - The schema doesn't reject a stray `kind` on a non-Other or a `url` on a Note (both ignored).

**Superseded 2026-12-30:** Pointers now get their own page at `/garden/<slug>` (decisions.md, "Pointer pages", 2026-12-30 11:34), and that page holds the outbound link to the Resource. Where this ticket says a Pointer has no page, opens its Resource straight from the list, or is left out of the sitemap, the later decision wins; the code follows it.
