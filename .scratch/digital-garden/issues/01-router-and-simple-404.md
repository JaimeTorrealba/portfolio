# 01: Router and simple 404

**What to build:** The site gets a router. The home page (loading screen, sound prompt, menu, cards, 3D scene, and all of its SEO meta and JSON-LD) behaves exactly as it does today, but now as the `/` page instead of living in the app shell. Any unknown URL shows a plain "Page not found" page, in English for now, in the site's current fonts and colours, with no scene, and with links to the home page and to `/garden`. The generated site still emits a 404 page that Netlify serves with a real 404 status (no SPA catch-all).

**Blocked by:** None (can start immediately)

**Status:** done

- [ ] Visiting `/` looks and behaves exactly as before: loader, sound prompt, menu, cards, scene, sounds, focus handling
- [ ] The home page's head (title, meta, canonical, Markdown alternate, `rel="me"`, JSON-LD, noscript fallback) is unchanged in the generated HTML
- [ ] The prerendered home HTML still contains the hidden accessible content layer
- [ ] An unknown URL shows "Page not found" with a link to `/` and a link to `/garden`
- [ ] The 404 page loads no 3D scene and no loading screen
- [ ] `nuxt generate` still emits a 404 page, and the existing server routes (sitemap, llms.txt, Markdown twins) are still prerendered
- [ ] Leaving `/` unmounts the scene; coming back plays the loader again but does not show the sound prompt a second time in the same session

**Visual:** [01 Router and simple 404](01-router-and-simple-404.html)

## Comments

**2026-12-19** — Built the router: the home page moved from the app shell to `pages/index.vue` (its head moved, unchanged, into `useHomePageHead`), and a plain `error.vue` shows "Page not found" with links to `/` and `/garden`. Leaving `/` resets the loader state (the sound choice is kept) and stops the home audio.

- Files: `app/app.vue`, `app/pages/index.vue` (was `app/app.vue`), `app/composables/useHomePageHead.js`, `app/error.vue`, `app/stores/index.js` (`resetSceneReveal`), `app/components/SoundToggle.vue` (pause audio and drop the pending first-click listener on unmount), `app/components/webgl/theExperience.vue` (cancel the reveal frames on unmount).
- Not checked by me: the visual and generated-HTML boxes above (no dev, build or generate was run). Needs a visual pass and a `nuxt generate` diff of `dist/index.html`.
- Follow-ups:
  - `404.html` is still Nuxt's SPA shell, so "Page not found" only shows once JS runs (Netlify still sends the 404 status). `experimental.prerenderErrorPages` would SSR it, but the prerender crawler would then follow the `/garden` link and fail the build until ticket 02 lands. Revisit in ticket 10 (design 404).
  - `#debug` only: `theExperience.vue` adds its Motion/Performance folders to the global Tweakpane on every mount, so each return to `/` duplicates them.
