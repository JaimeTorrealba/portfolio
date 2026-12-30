# 05: Reading language (EN / ES)

**What to build:** Garden pages and the 404 get a plain "EN / ES" toggle at the top (position and styling to be refined later). The Reading language defaults to UK English on a first visit, whatever the browser language, and the choice is kept in localStorage and read back on every garden page. Switching shows the Spanish copy of every Entry and Spanish UI strings, and sets `<html lang>` to `es` (`en-GB` for English). A Pointer whose Resource language differs from the Reading language says so (e.g. "Talk in English" on the Spanish copy). URLs never change with the language (see ADR 0001). Returning visitors who chose Spanish never see the English copy first: a tiny inline head script reads the stored choice before first paint and keeps the garden content hidden until the Spanish copy has rendered. Implemented with a small composable and a strings table, not `@nuxtjs/i18n`. The home page is not translated.

**Blocked by:** 02 (Garden list and Note pages), 04 (Pointers from the old Content card)

**Status:** done

- [ ] The toggle appears on `/garden`, every Note page and the 404, and not on `/`
- [ ] First visit: English, regardless of `navigator.language`
- [ ] Choosing ES switches the list, Note bodies, Pointer descriptions, badges, UI strings and 404 text to Spanish without changing the URL
- [ ] The choice survives reloads and navigation between garden pages (localStorage)
- [ ] `<html lang>` is `en-GB` or `es` to match
- [ ] English UI strings use UK spelling
- [ ] A Pointer whose Resource language differs from the Reading language shows a note saying which language the Resource is in
- [ ] Reloading a garden page with Spanish stored shows no flash of English; English visitors see the page with no delay
- [ ] The toggle is a real button, keyboard reachable, and announces the current language to screen readers

**Visual:** [05 Reading language (EN / ES)](05-reading-language-en-es.html)

## Comments

**2026-12-28** — Built the Reading language: an EN / ES button at the top of `/garden`, every Note page and every error page (not `/`). It switches the list, Note bodies, Pointer descriptions, badges, UI strings and the 404 between English and Spanish without changing the URL. It sets `<html lang>` to `en-GB` / `es`, and keeps the choice in localStorage (`garden-reading-language`). Pointers whose Resource is in the other language show "In Spanish" / "En inglés" next to the badge. Pages fetch both copies into their payload, so switching needs no query. A static inline head script keeps garden content hidden (`visibility: hidden`) for returning Spanish readers. A client plugin applies the stored choice on the first `app:suspense:resolve` (after the English hydration) and opens the gate one tick later.

- Files: `shared/readingLanguage.js` (constants, head script, gate style), `shared/gardenUiStrings.js` (strings table, now holds the badge labels), `shared/garden.js` (`getPointerBadgeKey`, `isResourceInOtherLanguage`, `queryEveryLanguageCopy`, `getEntriesInReadingLanguage`), `app/composables/useReadingLanguage.js`, `app/plugins/reading-language.client.js`, `app/components/garden/ReadingLanguageToggle.vue` (new), `app/components/garden/GardenListEntry.vue`, `app/layouts/garden.vue`, `app/pages/garden/index.vue`, `app/pages/garden/[slug].vue`, `app/error.vue`, `nuxt.config.js` (head script + style), `app/dev/gardenListFixtures.js` (`resourceLang` on fixtures).
- Checked: the head script, copy selection, badge keys and strings-table key parity in Node; `nuxt prepare`; every changed SFC compiles. No visual check, no generate, no screen-reader test.
- Choices made while building: the Resource-language note is a separate label ("En inglés") next to the badge, not one phrase like "Charla en inglés", so Spanish needs no gender agreement. The toggle's accessible name starts with the visible "EN / ES" (WCAG 2.5.3). The gate opens on its own after 3s if the app never takes over (script error, very slow device).
- Follow-ups:
  - Decide: keep the 3s safety timeout on the gate, or hide until the Spanish copy renders no matter how long (the "English flash" decision says the latter)?
  - Decide: `lang="<resourceLang>"` on Pointer titles, since they keep the Resource's own (untranslated) title and are now hyphenated and voiced in the Reading language.
  - Nothing enforces that an Entry's en/es copies share `type`, `kind`, `url` and `resourceLang`; the note reads `resourceLang` from each copy.
  - A Note with no Spanish copy falls back to English under `<html lang="es">`.
  - The toggle and Spanish text appear on every error page, not only the 404.
  - Check visually that a Note page reloaded with Spanish stored shows no English frame (the gate opens after one `nextTick`; `ContentRenderer` resolves components only on its first setup).
- Every follow-up above now lives in [11: Reading language and Garden SEO follow-ups](11-reading-language-and-seo-follow-ups.md).

**2026-12-30** — Scope changed: the Reading language is now site-wide, and the home page (menu, cards, sound choice, loader, hidden text version) is translated too. `@nuxtjs/i18n` (no_prefix) replaced the strings table (`shared/gardenUiStrings.js` → `i18n/messages/en.js` and `es.js`) and the `useState` behind `useReadingLanguage`. The localStorage key, the head-script gate and "first visit is English" are unchanged. The toggle moved to `app/components/common/ReadingLanguageToggle.vue` and also sits on `/`. See [ADR 0002](../../../docs/adr/0002-site-wide-reading-language-with-nuxt-i18n.md). The "not `@nuxtjs/i18n`" and "The home page is not translated" lines above are superseded.
