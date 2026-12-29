# 12: Recheck typography

**What to build:** Go over the type on the pages that show the site's fonts outside the 3D scene: the Garden list (`/garden`), Note pages (`/garden/<slug>`) and the 404. Tickets 02 and 01 only asked for "the site's fonts and colours", so most sizes, weights and spacing are browser defaults or one-off values chosen per component, not a shared scale. When this ticket is picked up, first ask Jaime what looks off and what the type should feel like. Log the answers in decisions.md before changing any CSS. Then fix what's agreed, in both Reading languages.

**Blocked by:** 02 (Garden list and Note pages)

**Status:** needs-input (HITL: ask Jaime what looks off and the direction before changing CSS)

## What's there today

- **Fonts:** Sentient Regular (400) and Bold (700) only, from `public/fonts/`, declared in `app/assets/style/base.css`. Code uses the system monospace stack.
- **Base:** `base.css` sets `font-weight: normal` on every element and sets no body `font-size`, so text is the browser's 16px.
- **Garden layout** (`app/layouts/garden.vue`): `max-width: 70ch`, `line-height: 1.6`.
- **Page titles:** `clamp(2rem, 6vw, 3rem)` on the list and Note pages, but `clamp(2rem, 6vw, 3.5rem)` on the 404.
- **Note headings** (`app/pages/garden/[slug].vue`): `h2`–`h6` set weight 700 and `line-height: 1.25` but no sizes, so the browser defaults apply.
- **List rows** (`app/components/garden/GardenListEntry.vue`): title `1.35rem`, badge `0.75rem` with `0.08em` tracking, description `0.85rem`.
- **Small caps-style labels:** tracking is `0.08em` on the badge and the EN / ES toggle, but `0.1em` on the 404 status.

## Checks

- [ ] What looks off, and the direction, gathered from Jaime and logged in decisions.md
- [ ] One type scale (sizes, weights, line heights, tracking) shared by the list, Note and 404 pages, instead of per-component values
- [ ] Note headings `h2`–`h6` have explicit sizes; `h5` and `h6` aren't smaller than body text, which is what the browser defaults give
- [ ] Italic: there is no Sentient Italic, so `*emphasis*` in a Note renders as a fake slanted Regular. Add the italic face, or choose another style for emphasis
- [ ] Body text size and measure read comfortably on a phone (320px) and on a wide screen
- [ ] Inline code and code blocks sit well next to Sentient (size, line height)
- [ ] Spanish text (longer words, accents, `¿ ¡`) breaks and hyphenates cleanly at every size
- [ ] Fonts still load with `font-display: swap`; any new face is preloaded only if it's used above the fold
- [ ] Nothing changes on the home page, unless Jaime asks for it

**Note:** if ticket 07 adopts a UI library, its theme should carry the scale agreed here.

**Visual:** none
