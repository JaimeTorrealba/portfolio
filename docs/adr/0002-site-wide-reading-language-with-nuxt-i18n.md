# The Reading language covers the whole site, with @nuxtjs/i18n on one URL per page

The home page, its cards and dialogs are now translated too, so the Reading language is site-wide: one EN / ES choice shared by `/`, the Garden and the error pages. UI strings (labels, buttons, dialogs, aria text) are `@nuxtjs/i18n` messages, with the `no_prefix` strategy so every page keeps its single URL (ADR 0001 still holds: only the prerendered English copy is indexed, and the head metadata stays English). Long-form content stays split per language in files, not in messages: the Garden's Markdown collections (`content/en`, `content/es`) and the profile's Spanish text (`i18n/profileSpanish.js`, laid over the English `shared/profile.js`).

## Considered Options

- **Keep the home-made strings table and composable**: no dependency, but every new string needs hand-written plumbing, and it would grow into a smaller, worse copy of vue-i18n (interpolation, fallbacks, missing-key warnings).
- **The module's own language memory (cookie + browser-language detection)**: rejected. The site is a static prerender, so no server ever reads the cookie, browser detection would break "first visits get English", and returning visitors' existing choice lives in localStorage. The choice stays in localStorage (key `garden-reading-language`, kept as-is so nobody loses their choice), restored after hydration, behind the same head-script gate as before.
- **`/es/` prefix strategy**: still rejected for the reasons in ADR 0001.

## Consequences

- Messages are bundled through the vue-i18n config (`i18n/i18n.config.js`), not lazy locale files, so they ship with the app. The module still requests its per-language `/_i18n/.../messages.json` on a switch (prerendered by `nuxt generate`); if that request fails it only logs a warning, and the bundled messages still apply.
- vue-i18n gives `@`, `{`, `}` and `|` special meanings in messages; a literal one has to be written as `{'@'}` and so on.
