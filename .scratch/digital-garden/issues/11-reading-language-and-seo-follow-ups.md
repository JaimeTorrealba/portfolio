# 11: Reading language and Garden SEO follow-ups

**What to build:** The loose ends left by tickets 05 (Reading language) and 06 (Garden SEO). Some are decisions for Jaime, some are checks on a real deploy or in the browser, and the rest are small fixes. Settle the decisions first and log them in decisions.md. Then do the checks and build the fixes, in either order. Any item Jaime decides to drop is ticked with a note saying so.

**Blocked by:** 05 (Reading language), 06 (Garden SEO)

**Status:** done

## Decisions for Jaime

- [x] **Gate fallback:** the gate that hides garden content from returning Spanish readers opens by itself after 3s if the app never takes over (a script error or a very slow device). That shows English, which goes against the "English flash for returning Spanish readers" decision ("stays hidden until the Spanish copy renders"). Keep the 3s fallback, change the delay, or hide for as long as it takes? Recommended: keep it, since a page that stays blank forever is worse than a late English flash.
  - Decided 2026-12-29: keep the 3s fallback. No change.
- [x] **Pointer title language:** Pointer titles keep the Resource's own, untranslated title. On Spanish pages, English titles are hyphenated with Spanish rules and read by screen readers in a Spanish voice. Add `lang="<resourceLang>"` on Pointer titles? Recommended: yes, as long as titles stay untranslated.
  - Decided 2026-12-29: no. Dropped; titles stay under the page language.
  - Replaced 2026-12-31: yes. Pointer titles in the other language carry `lang="<resourceLang>"` in the `/garden` list, on Pointer pages and in the hidden layer of `/` (`getGardenEntryTitleLang` in `shared/garden.ts`).
- [x] **Template note:** `template-note` is a Note, so it is listed on `/garden`, in `sitemap.xml`, and indexed. Keep it public, or add a draft/hidden flag that keeps it out of the list and the sitemap?
  - Decided 2026-12-29: delete it, with the other dummy data (its image, the `/garden` dev fixtures, the worst-case Note draft). The authoring guide moved to `docs/garden-authoring.md`.
- [x] **`og:locale`:** Garden pages declare `en_GB` (UK English) and the home page uses `site.locale` (`en_US`). Align them, and if so, on which?
  - Decided 2026-12-29: align on `en_GB`. `site.locale` is now `en_GB`, and Garden pages read it.
- [x] **Browser tab title in Spanish:** the `<title>` on Garden pages stays English for Spanish readers, so the indexed head stays English. The 404's title already follows the Reading language. Should the title follow the Reading language after hydration, with canonical and Open Graph left in English?
  - Decided 2026-12-29: keep it English. No change.
- [x] **Toggle on every error page:** the EN / ES toggle and Spanish text show on every error page, not only the 404. Keep that, or limit them to the 404?
  - Decided 2026-12-29: keep them on every error page. No change.

## Checks

- [x] **Trailing slash on Netlify:** after a deploy, run `curl -I https://jaimetorrealba.com/garden` and `curl -I https://jaimetorrealba.com/garden/<note-slug>`. Nuxt writes `garden/index.html`. If Netlify answers with a 301 to `/garden/`, make the canonicals and sitemap `<loc>`s match what Netlify serves, or set `nitro.prerender.autoSubfolderIndex: false`.
  - Moved to ticket 13 (needs a deploy).
- [x] **No English frame on a Note page:** reload a Note page with Spanish stored, and confirm that no frame of the English body shows. The gate opens one `nextTick` after the switch. `ContentRenderer` resolves its components only in its first setup, so a component used only by the Spanish body could load late.
  - Moved to ticket 13 (needs a browser, and a Note: none exist since the template Note was deleted).
- [x] **Prerendered output:** after `nuxt generate`, `/garden` and a Note page have their title, description, canonical and Open Graph tags in the HTML. `sitemap.xml` lists `/`, `/garden` and every Note, with no Pointers.
  - Moved to ticket 13 (needs `nuxt generate`).

## Fixes

- [x] **Copies agree:** the content check (`content.schema.js`) fails when an Entry's English and Spanish copies disagree on `type`, `kind`, `url` or `resourceLang`. The Resource-language note reads `resourceLang` from each copy separately, so a mismatch makes it wrong in one language.
  - Built: each copy is checked against the other copy's file and left out when they disagree.
- [x] **Missing Spanish copy:** a Note with no Spanish copy falls back to English but sits under `<html lang="es">`. Mark the fallback with `lang="en"`, or make the content check require both copies.
  - Built: the content check requires both copies (from the "Pairing the English and Spanish copies" decision: every Entry has Spanish).
- [x] **Garden `lastmod`:** Garden URLs in `sitemap.xml` have no `<lastmod>` because Entries have no dates. Revisit when dates exist (out of scope for v1, see the "Growth stages and planted/tended dates" decision).
  - Moved to ticket 13, under Deferred.

**Visual:** none

## Comments

**2026-12-29** — Jaime settled the six decisions (logged in decisions.md). The template Note and the other dummy data are gone, `og:locale` is `en_GB` site-wide, and the content check now leaves out any Entry copy whose other copy is missing or disagrees on `type`, `kind`, `url` or `resourceLang`. The three checks and the Garden `lastmod` moved to [13: Garden post-deploy checks](13-garden-post-deploy-checks.md).

- Files: `content.schema.js` (the copies check; `rejectIncompleteGardenEntry` renamed `rejectInvalidGardenEntry`), `nuxt.config.js` (the hook's new name), `shared/garden.js` (`findLanguageByCollectionName`, `findOtherCopyLanguage`, `DEFAULT_RESOURCE_LANGUAGE`), `shared/profile.js` (`locale`), `app/composables/useGardenPageHead.js`, `app/pages/garden/index.vue` (dev fixtures removed), `docs/garden-authoring.md` (new, the guide from the template Note). Deleted: `content/{en,es}/template-note.md`, `public/garden/template-note/`, `app/dev/`, `.scratch/digital-garden/break-ui/`.
- Checked: the content check in Node against the 16 real copies (all pass) and against crafted pairs: a missing copy, `type`/`resourceLang`/`url` mismatches (rejected from both sides), and quoted or commented values in the other copy (accepted). The changed components compile. Not run: `nuxt generate` or dev, so the hook is unchecked inside Nuxt.
- Follow-ups:
  - Nuxt Content only re-parses a file whose own text changed, so a local build can miss a problem caused by editing or deleting the other copy. A build without `.data/` checks every file (noted in `docs/garden-authoring.md`; ticket 13 runs a clean build).
  - The Garden has no Notes now. `/garden/<slug>` and the Note page code stay, but nothing exercises them until the first real Note.
