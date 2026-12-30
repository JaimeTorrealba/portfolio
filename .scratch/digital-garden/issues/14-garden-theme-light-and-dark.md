# 14: Garden theme (dark by default, light as the option)

**What to build:** A Theme option in the settings menu on the Garden pages (`/garden` and `/garden/<slug>`). Dark is the default and is what the Garden looks like today (#111 background, white text). The option switches to a light theme and back. The settings menu (`app/components/common/SettingsMenu.vue`) already takes options as named slots: add `'theme'` after `'readingLanguage'` in `app/layouts/garden.vue` and give it a `#theme` slot with a round button, like `ReadingLanguageToggle.vue`.

**Blocked by:** none (12, Recheck typography, and 07, UI library, may change the colours; agree the light palette with Jaime first)

**Status:** needs-input (HITL: ask Jaime for the light palette, and whether the 404 page follows the theme, before building)

## Checks

- [ ] Light palette agreed with Jaime and logged in decisions.md (background, text, links, badges, the settings menu's glass buttons, code blocks)
- [ ] Theme option in the Garden settings menu, after Reading language; the button shows the current theme (moon / sun icon) and its accessible name says the current theme and what pressing it does
- [ ] Dark stays the default for a first visit; decide with Jaime whether `prefers-color-scheme: light` should pick light on a first visit
- [ ] The choice is kept in localStorage, like the Reading language, and applied before the first paint, so a returning light-theme reader never sees a dark frame (same idea as the reading-language gate)
- [ ] The home ↔ Garden transition still hands off on #111: in light theme the Garden frame must not flash dark, or the hand-off colour changes too (decide with Jaime)
- [ ] The settings menu's glass buttons (white on translucent white) stay visible on a light background
- [ ] Colour contrast meets WCAG AA in both themes
- [ ] The home page is unchanged (the scene is always night); the 404 follows whatever Jaime decides

**Visual:** none
