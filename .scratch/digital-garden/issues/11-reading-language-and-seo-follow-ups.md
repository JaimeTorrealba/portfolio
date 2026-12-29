# 11: Reading language and Garden SEO follow-ups

**What to build:** The loose ends left by tickets 05 (Reading language) and 06 (Garden SEO). Some are decisions for Jaime, some are checks on a real deploy or in the browser, and the rest are small fixes. Settle the decisions first and log them in decisions.md. Then do the checks and build the fixes, in either order. Any item Jaime decides to drop is ticked with a note saying so.

**Blocked by:** 05 (Reading language), 06 (Garden SEO)

**Status:** needs-input (HITL: Jaime settles the decisions below before the fixes are built)

## Decisions for Jaime

- [ ] **Gate fallback:** the gate that hides garden content from returning Spanish readers opens by itself after 3s if the app never takes over (a script error or a very slow device). That shows English, which goes against the "English flash for returning Spanish readers" decision ("stays hidden until the Spanish copy renders"). Keep the 3s fallback, change the delay, or hide for as long as it takes? Recommended: keep it, since a page that stays blank forever is worse than a late English flash.
- [ ] **Pointer title language:** Pointer titles keep the Resource's own, untranslated title. On Spanish pages, English titles are hyphenated with Spanish rules and read by screen readers in a Spanish voice. Add `lang="<resourceLang>"` on Pointer titles? Recommended: yes, as long as titles stay untranslated.
- [ ] **Template note:** `template-note` is a Note, so it is listed on `/garden`, in `sitemap.xml`, and indexed. Keep it public, or add a draft/hidden flag that keeps it out of the list and the sitemap?
- [ ] **`og:locale`:** Garden pages declare `en_GB` (UK English) and the home page uses `site.locale` (`en_US`). Align them, and if so, on which?
- [ ] **Browser tab title in Spanish:** the `<title>` on Garden pages stays English for Spanish readers, so the indexed head stays English. The 404's title already follows the Reading language. Should the title follow the Reading language after hydration, with canonical and Open Graph left in English?
- [ ] **Toggle on every error page:** the EN / ES toggle and Spanish text show on every error page, not only the 404. Keep that, or limit them to the 404?

## Checks

- [ ] **Trailing slash on Netlify:** after a deploy, run `curl -I https://jaimetorrealba.com/garden` and `curl -I https://jaimetorrealba.com/garden/<note-slug>`. Nuxt writes `garden/index.html`. If Netlify answers with a 301 to `/garden/`, make the canonicals and sitemap `<loc>`s match what Netlify serves, or set `nitro.prerender.autoSubfolderIndex: false`.
- [ ] **No English frame on a Note page:** reload a Note page with Spanish stored, and confirm that no frame of the English body shows. The gate opens one `nextTick` after the switch. `ContentRenderer` resolves its components only in its first setup, so a component used only by the Spanish body could load late.
- [ ] **Prerendered output:** after `nuxt generate`, `/garden` and a Note page have their title, description, canonical and Open Graph tags in the HTML. `sitemap.xml` lists `/`, `/garden` and every Note, with no Pointers.

## Fixes

- [ ] **Copies agree:** the content check (`content.schema.js`) fails when an Entry's English and Spanish copies disagree on `type`, `kind`, `url` or `resourceLang`. The Resource-language note reads `resourceLang` from each copy separately, so a mismatch makes it wrong in one language.
- [ ] **Missing Spanish copy:** a Note with no Spanish copy falls back to English but sits under `<html lang="es">`. Mark the fallback with `lang="en"`, or make the content check require both copies.
- [ ] **Garden `lastmod`:** Garden URLs in `sitemap.xml` have no `<lastmod>` because Entries have no dates. Revisit when dates exist (out of scope for v1, see the "Growth stages and planted/tended dates" decision).

**Visual:** none
