# 13: Garden post-deploy checks

**What to build:** The checks left open by ticket 11 (Reading language and Garden SEO follow-ups). They need a real deploy, a browser or `nuxt generate`, so they could not be done while building. Run each one, fix what fails, and tick it with what was found. Two of them need a Note, and the Garden has none since the template Note was deleted (ticket 11): run those once the first real Note is published.

**Blocked by:** none (the Note checks wait for the first real Note)

**Status:** needs-check (HITL: needs a deploy, a browser and `nuxt generate`)

## Checks

- [ ] **Trailing slash on Netlify:** after a deploy, run `curl -I https://jaimetorrealba.com/garden` and, once a Note exists, `curl -I https://jaimetorrealba.com/garden/<note-slug>`. Nuxt writes `garden/index.html`. If Netlify answers with a 301 to `/garden/`, make the canonicals and sitemap `<loc>`s match what Netlify serves, or set `nitro.prerender.autoSubfolderIndex: false`.
- [ ] **No English frame on a Note page** (needs a Note): reload a Note page with Spanish stored, and confirm that no frame of the English body shows. The gate opens one `nextTick` after the switch. `ContentRenderer` resolves its components only in its first setup, so a component used only by the Spanish body could load late.
- [ ] **Prerendered output:** after `nuxt generate`, `/garden` (and, once one exists, a Note page) has its title, description, canonical and Open Graph tags in the HTML, with `og:locale` `en_GB`. `sitemap.xml` lists `/`, `/garden` and every Entry's page, Notes and Pointers (Pointer pages, decided 2026-12-30). `llms.txt`, `llms-full.txt`, `/index.md` and the hidden accessible layer of `/` list the 8 Pointers (ticket 09).
- [ ] **Copies check on a clean build:** with no `.data/` cache, `nuxt generate` logs no "ignored because parsing is failed" for any Entry, so every Entry has both copies and they agree.

## Deferred

- [ ] **Garden `lastmod`:** Garden URLs in `sitemap.xml` have no `<lastmod>` because Entries have no dates. Revisit when dates exist (out of scope for v1, see the "Growth stages and planted/tended dates" decision).

**Visual:** none
