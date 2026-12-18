# 05: Reading language (EN / ES)

**What to build:** Garden pages and the 404 get a plain "EN / ES" toggle at the top (position and styling to be refined later). The Reading language defaults to UK English on a first visit, whatever the browser language, and the choice is kept in localStorage and read back on every garden page. Switching shows the Spanish copy of every Entry and Spanish UI strings, and sets `<html lang>` to `es` (`en-GB` for English). A Pointer whose Resource language differs from the Reading language says so (e.g. "Talk in English" on the Spanish copy). URLs never change with the language (see ADR 0001). Returning visitors who chose Spanish never see the English copy first: a tiny inline head script reads the stored choice before first paint and keeps the garden content hidden until the Spanish copy has rendered. Implemented with a small composable and a strings table, not `@nuxtjs/i18n`. The home page is not translated.

**Blocked by:** 02 (Garden list and Note pages), 04 (Pointers from the old Content card)

**Status:** ready-for-agent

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
