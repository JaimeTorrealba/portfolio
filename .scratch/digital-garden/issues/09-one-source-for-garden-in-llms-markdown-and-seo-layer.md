# 09: One source for the Garden in llms.txt, Markdown twins and the SEO layer

**What to build:** The Garden becomes the only source of the talks, podcasts, course and OSS data. llms.txt, llms-full.txt, the Markdown twins of the home page and the hidden accessible layer read Garden Entries (Pointers and Notes) instead of the profile data, and the content list is removed from the profile data. Garden Entries are listed in llms.txt and the Markdown twins.

**Blocked by:** 04 (Pointers from the old Content card), 06 (Garden SEO)

**Status:** done

- [x] llms.txt and llms-full.txt list Garden Entries (Pointers with their Resource URL, Notes with their Garden URL), in English
- [x] The Markdown twins and the hidden accessible layer list the same Entries
- [x] The content list and its label maps are gone from the profile data, with no remaining readers
- [x] The sitemap's last-modified date still reflects content changes

**Visual:** [09 One source for the Garden in llms.txt, Markdown twins and the SEO layer](09-one-source-for-garden-in-llms-markdown-and-seo-layer.html)

## Comments

**2026-12-29** — llms.txt, llms-full.txt, the Markdown twins (`/index.md`, `/index.html.md`) and the hidden accessible layer of `/` now read the English copy of every Garden Entry. Pointers link to their Resource and Notes to their Garden URL, with the type label from the English Garden badges and "(in Spanish)" when the Resource isn't in English. llms.txt groups them as Garden notes / Talks, podcasts and posts / Courses and open source; the other three list them in `/garden`'s order. `content`, `contentTypeLabels` and `languageNames` are gone from `shared/profile.js`. The sitemap's `/` lastmod still reads `site.updated`, now bumped to 2026-12-29, and its comment, the sitemap comment and the template Note (both copies) say to bump it when an Entry is added, removed or its title or description changes.

- Files: `shared/gardenEntryEnglishText.js` (new), `shared/garden.js` (`isNote`, `isOther`, `isOtherOfKind`, `isTalkPodcastOrPost`), `shared/profile.js`, `server/utils/llm.js` (deleted, split into `llmTextParts.js`, `llmsTxt.js`, `llmsFullTxt.js`, `homeMarkdown.js`), `server/utils/gardenEntries.js` (new), `server/routes/llms.txt.js`, `llms-full.txt.js`, `index.md.js`, `sitemap.xml.js` (comment), `app/components/AccessibleContent.vue`, `content/{en,es}/template-note.md`.
- Checked: the three builders run in Node on the real `content/en` frontmatter (no `undefined`, an empty Garden leaves no empty sections, output unchanged by the review fixes); `AccessibleContent.vue` compiles. Not run: `nuxt generate`, so the real server query and the prerendered hidden layer of `/` are unchecked.
- Beyond the ticket: a `/garden` link in llms.txt's Pages list, and a missing full stop after the bio in llms.txt's summary line.
- Follow-ups:
  - `site.updated` is still a date bumped by hand. Making it automatic needs Entry dates (see ticket 11, "Garden `lastmod`").
  - `template-note` is now also listed in llms.txt, llms-full.txt, `/index.md` and the hidden layer of `/`. It follows the template-note decision in ticket 11.
  - The hidden layer links Notes through the router (relative path); the text files use absolute URLs.

**2026-12-31** — The Pointer pages work (2026-12-30) had switched llms.txt and `/index.md` to link Pointers to their Garden page. Jaime confirmed the original requirement, so both link a Pointer to its Resource again (`getGardenEntryResourceOrPageLink` in `shared/gardenEntryEnglishText.ts`); Notes still link to their Garden page, and llms-full.txt keeps both lines (`Link:` and `Resource:`).
