# Garden language is chosen client-side, on one URL per entry

The Garden has an English and a Spanish copy of every Entry, but each Entry has a single URL (`/garden/<slug>`, no `/es/...`). The visitor picks the Reading language with a toggle and the choice is kept in localStorage; first visits get UK English, without browser-language detection. We chose this because it is the simplest setup that matches how the site is used, and we accept the cost: only the prerendered English copy is indexed by search engines, and a shared link always opens in the visitor's own stored language, never in Spanish by default.

## Considered Options

- **`/es/` prefix with `hreflang` (e.g. `@nuxtjs/i18n` prefix strategy)**: Spanish would be indexed and shareable, at the cost of twice the routes to prerender and a URL scheme to keep forever. Rejected for v1; switching later means adding the `/es` routes, keeping the current URLs as English, and adding redirects.
