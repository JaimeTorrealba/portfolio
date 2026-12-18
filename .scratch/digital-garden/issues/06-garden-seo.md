# 06: Garden SEO

**What to build:** `/garden` and every Note page carry their own title, description and canonical URL (English copy, since only English is indexed, see ADR 0001), plus Open Graph basics, and are listed in `sitemap.xml` next to the home page. Pointers have no page, so they are not in the sitemap.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** ready-for-agent

- [ ] `/garden` has its own title, description and canonical in the prerendered HTML
- [ ] Each Note page has a title and description from its frontmatter and a canonical to its own URL
- [ ] `sitemap.xml` lists `/`, `/garden` and every Note page
- [ ] The home page's SEO is unchanged

**Visual:** [06 Garden SEO](06-garden-seo.html)
