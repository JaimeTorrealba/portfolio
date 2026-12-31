# 06: Garden SEO

**What to build:** `/garden` and every Note page carry their own title, description and canonical URL (English copy, since only English is indexed, see ADR 0001), plus Open Graph basics, and are listed in `sitemap.xml` next to the home page. Pointers have no page, so they are not in the sitemap.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** done

- [ ] `/garden` has its own title, description and canonical in the prerendered HTML
- [ ] Each Note page has a title and description from its frontmatter and a canonical to its own URL
- [ ] `sitemap.xml` lists `/`, `/garden` and every Note page
- [ ] The home page's SEO is unchanged

**Visual:** [06 Garden SEO](06-garden-seo.html)

## Comments

**2026-12-28** — `/garden` and every Note page set their own title (`<title> — Jaime Torrealba`), description, canonical (`https://jaimetorrealba.com/garden[/<slug>]`) and Open Graph basics, always from the English copy (ADR 0001), so the Reading language never changes them. `sitemap.xml` now lists `/` (with its lastmod, unchanged), `/garden` and every English Note, queried with Nuxt Content's server `queryCollection`; Pointers are left out. The home page head is untouched.

- Files: `app/composables/useGardenPageHead.js` (new), `app/pages/garden/index.vue`, `app/pages/garden/[slug].vue`, `server/routes/sitemap.xml.js`.
- Checked: the sitemap handler in Node with the content query stubbed (home entry byte-identical, Notes only, XML-escaped `<loc>`); both pages compile; `nuxt prepare`. Not run: `nuxt generate`, so the real prerendered head and sitemap are unchecked.
- Beyond the ticket's wording: `og:image` (the portrait), `og:site_name`, `og:locale` and `twitter:card` / `twitter:site`.
- Follow-ups:
  - After deploy, `curl -I https://jaimetorrealba.com/garden`: Nuxt writes `garden/index.html`. If Netlify answers with a 301 to `/garden/`, canonicals and sitemap entries point at a redirect and must match whatever Netlify serves (or set `prerender.autoSubfolderIndex: false`).
  - Decide: `template-note` is a Note, so it is listed on `/garden`, in the sitemap and indexed. Keep it public, or add a draft/hidden flag?
  - Garden pages declare `og:locale` `en_GB`; the home page uses `site.locale` (`en_US`).
  - The `<title>` stays English for Spanish readers (the 404's follows the Reading language).
  - Entries have no dates, so Garden URLs have no `<lastmod>`.
- Every follow-up above now lives in [11: Reading language and Garden SEO follow-ups](11-reading-language-and-seo-follow-ups.md).

**Superseded 2026-12-30:** Pointers now get their own page at `/garden/<slug>` (decisions.md, "Pointer pages", 2026-12-30 11:34), and that page holds the outbound link to the Resource. Where this ticket says a Pointer has no page, opens its Resource straight from the list, or is left out of the sitemap, the later decision wins; the code follows it.
