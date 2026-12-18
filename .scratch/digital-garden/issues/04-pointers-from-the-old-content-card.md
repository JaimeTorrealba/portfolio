# 04: Pointers from the old Content card

**What to build:** Every item that used to be on the Content card (three talks, two podcasts, the course and two OSS packages) becomes a Pointer Entry in the Garden, with an English and a Spanish copy. A Pointer has a type (Post, Talk, Podcast, Other), a Kind when it is an Other (Course or Open source), the URL of its Resource, and the Resource language (English unless set). In the `/garden` list, a Pointer shows a badge with its type (or its Kind, for Others) and opens the Resource in a new tab; it has no page of its own (`/garden/<pointer-slug>` is a 404). The Spanish copies are drafted from the English text and handed to Jaime for review. The profile data keeps its own copy until ticket 09.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** ready-for-agent

- [ ] The Entry schema accepts `type` note | post | talk | podcast | other, `kind` course | oss (required only for other), `url` (required for every Pointer) and `resourceLang` en | es (default en)
- [ ] All 8 items from the Content card exist as Pointers, English and Spanish copies, with their URLs and Resource languages (the course and the My Typeof Radio podcast are Spanish)
- [ ] In the list, Pointers show their badge ("Talk", "Podcast", "Post", "Course", "Open source") and open their Resource in a new tab with `rel="noopener noreferrer"` and a screen-reader "(opens in a new tab)" hint
- [ ] Notes still open their own page; Pointers have no page
- [ ] The Spanish drafts are listed in the hand-off for Jaime to review

**Visual:** [04 Pointers from the old Content card](04-pointers-from-the-old-content-card.html)
