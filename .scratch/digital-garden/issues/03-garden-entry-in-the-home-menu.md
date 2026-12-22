# 03: Garden entry in the home menu

**What to build:** On the home menu, the "Content" entry becomes "Garden", in the same position. It is an internal link to `/garden` (no external-link icon, same tab), with the same hover sound, hover scale and enter/leave animations as the other menu entries. The Content card is removed from the UI. Its data (talks, podcasts, course, OSS) stays in the shared profile data, so the hidden accessible layer, llms.txt and the Markdown twins keep listing it until ticket 09.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** done

- [ ] The menu reads "About me, Garden, Experience, Creative lab, Demos" in that order
- [ ] Clicking or pressing Enter on "Garden" navigates to `/garden` in the same tab
- [ ] "Garden" plays the hover sound and the same enter/leave animation as its neighbours (no dev-only fragment from template comments)
- [ ] The Content card component and everything only it used are deleted; nothing else opens it
- [ ] The talks data still appears in the hidden accessible layer, llms.txt and the Markdown twins

**Visual:** [03 Garden entry in the home menu](03-garden-entry-in-the-home-menu.html)

## Comments

**2026-12-19** — "Content" in the home menu is now "Garden", an internal link to `/garden` (a new `internalHref` variant of MenuButton: same tab, no icon, same hover sound, scale and enter/leave animation). The Content card is deleted; its data stays in `shared/profile.js` and is still listed by the hidden accessible layer, llms.txt and the Markdown twins.

- Files: `app/components/theMenu.vue`, `app/components/common/MenuButton.vue`, `app/components/common/AnimatedList.vue` (dropped the `itemPointerEnter` emit only the card used), `app/components/cards/ContentCard.vue` (deleted), `server/utils/llm.js` (the descriptions of the menu and the card count, which would otherwise describe a card that no longer exists; the talks list is kept with a new heading), `shared/profile.js` and `nuxt.config.js` (comments only).
- Checked: MenuButton compiled in dev mode has no root fragment; `data-index` and `@pointerenter` fall through NuxtLink to the `<a>`; the rendered index.md / llms.txt read correctly. No visual check, no generate.
- Follow-ups:
  - Clicking "Garden" swaps to `/garden` at once, without the menu's exit animation (the other entries play it before their card opens). Belongs to ticket 08 (index ↔ garden transition).
  - The prerendered `/` has no `<a href="/garden">` (the menu is client-only), so crawlers only find the Garden through the sitemap. Tickets 06/09.
