# 08: Index ↔ garden transition

**What to build:** A beautiful transition between the home page and the Garden, in both directions. The design is settled with Jaime when this ticket starts, including whether the 3D scene stays alive while on the Garden (today it unmounts and the loader plays again on return).

**Blocked by:** 03 (Garden entry in the home menu)

**Status:** done

- [x] Transition design agreed with Jaime and logged in decisions.md ("/build-ticket 08, propose to me ideas — 2026-12-28 22:10")
- [x] Criteria written once the design was settled (below)
- [x] Respects reduced motion

Criteria from the agreed design ("Into the fog"):

- [x] The scene is still destroyed on the Garden (it unmounts under the #111 cover)
- [x] Home → Garden: the menu leaves and the fog thickens until the scene is flat #111, the Garden's background; then the route changes and the Garden fades up. About 1.2s from click until the Garden reads
- [x] Fog only: the camera does not move
- [x] Garden → home: the Garden fades into the #111 background, the loader plays as always, and when it lifts the rebuilt scene starts in dense fog that clears
- [x] The fog clearing only happens after coming back from the Garden; a first visit (or a direct visit to `/`) is unchanged
- [x] No sound
- [x] Reduced motion: a short plain cross-fade through #111 both ways (no fog, no movement); the scene appears without fog on return
- [x] Direct visits to `/garden` and the 404 show no transition, and nothing is left hidden

## Comments

**2026-12-28** — Built "Into the fog". A client router guard holds each home ↔ Garden navigation until its leave has played. Each step tweens one of three 0..1 store veils that the components render. `fogVeil` thickens the scene fog for the ground (Atmosphere.vue) and drives a depth-based post-processing veil for everything that opts out of fog (trees, sky, moon, clouds, smoke), which lands on exact #111 after tone mapping. `screenVeil` is a #111 cover over the home page. `gardenVeil` fades and rises the Garden frame. Home → Garden: fog 0.7s (power2.in), cover 0.45–0.75s, route change, Garden enter 0.45s (power2.out). Garden → home: Garden leave 0.35s, loader, fog clears over 1.6s (power2.out) as the loader lifts.

- Files: `app/utils/homeGardenTransition.js` (new), `app/plugins/home-garden-transition.client.js` (new), `app/components/webgl/gardenVeil.js` (new), `app/stores/index.js`, `app/components/webgl/components/Atmosphere.vue`, `app/components/webgl/components/PostProcessing.vue` (tone mapping and the output colour space now applied in its output node via `renderOutput`, same settings), `app/pages/index.vue`, `app/components/theMenu.vue`, `app/layouts/garden.vue`.
- Checked: every sequence in Node with real GSAP and a fake store (timings, end states, reduced motion, loader still up, direct visit, interrupted leaves); the veil node builds and its falloff (nothing at 0, sky first, trees by 0.75, ground last); every changed SFC compiles; `nuxt prepare`. Not checked: anything on screen.
- Follow-ups:
  - Check by eye: the handover from the post veil to the DOM cover should be seamless (both #111 in display space), and the first visit must look exactly as before (the post pass now applies tone mapping itself).
  - The lowest GPU tier has no post-processing: there the trees, moon and clouds fade with the cover on the way out and appear sharp on return while only the ground clears.
  - A double click or Back during a leave is handled (the leave runs once; any other navigation undoes it), but only checked in Node.
  - The transition state sits in the main store (4 fields); a small store of its own would keep it apart if it grows.

**2026-12-28** — Jaime found the transition not good on first look. Added GSDevTools to tune it. Each leg is now one GSAP timeline built from `TRANSITION_LEGS` (`app/utils/homeGardenTransition.js`). `app/plugins/gsap-devtools.client.js` (dev server only, behind `#debug`) shows a paused preview of the current page's legs, so they can be scrubbed without navigating: on `/`, "fog clears" and "home leaves"; on the Garden, "Garden enters" and "Garden leaves".

**2026-12-28** — Jaime's feedback: "the fog doesn't fill the view, everything just feels like it turns down to the #111". The fog was the same colour as the background, so it read as a fade to black. The veil is now a moonlit mist (#1a1f29 to #465063, drifting fractal-noise billows with a ragged front) that rolls in from far to near and fills the view. The noise only runs while the veil is up. The scene fog takes a matching mist colour (`mistColour`, tunable in the Atmosphere pane under "Garden Transition"). The swap to #111 is now a separate step at the end (0.55–0.8s). Retimed: mist 0.65s `sine.inOut` (shows from the first frames), Garden enter 0.4s. The return trip clears out of the same mist.

**2026-12-28** — Jaime's direction: animate the "volumetric fog" (the drifting smoke puffs in `Smoke.vue`), not the scene fog; it grows, goes to full opacity, then changes colour gradually to #111. The home → Garden leave is 1.2s. Removed the scene-fog veil (`Atmosphere.vue`) and the post-processing mist (`PostProcessing.vue` and the deleted `webgl/gardenVeil.js`), so those files match HEAD again. The store's `fogVeil` became `smokeSwell` (quads grow ×3.5, opacity up to 3, ground fade dropped) and `smokeDarkening` (tint to #111). Leave: swell 0–0.75s `sine.inOut`, darkening 0.5–1.05s `sine.inOut`, cover 0.95–1.2s, then the Garden fades up (0.4s). The return trip starts in the dark, swollen smoke: darkening clears over 0.8s, swell from 0.3s over 1.3s (`power2.out`). The puff texture moved to `webgl/smokePuffTexture.js`, because Smoke.vue was over 250 lines.

**2026-12-28** — Jaime: growing the smoke and raising its opacity was a technique, not the goal. The whole view must be hidden by fog, and grass and gaps still showed through. Added `FogCurtain.vue`: a full-screen fog billboard locked to the camera (clip-space quad, drawn last, no depth test). It is driven by the same `smokeSwell` (fractal-noise billows come in thickest first, until every pixel is fog at 1) and `smokeDarkening` (to #111). It isn't drawn at all while both are 0. On the 1.2s leave, fog starts at about 0.25s and fills the view by 0.75s, then darkens; the #111 cover hands off at 0.95–1.2s.

**2026-12-28** — Tweaks: the smoke growing/opacity phase is gone (`Smoke.vue` matches HEAD again, and `webgl/smokePuffTexture.js` is deleted). The fog billboard now billows in from the first frame (`fogCover`, 0.3s, `power1.out`) and hides the view by 0.3s. Only then does the menu leave: a flag step at 0.3s sets `isLeavingHome`, and the buttons play their usual exit. Then come darkening 0.4–0.95s and the cover 0.95–1.2s; the total stays 1.2s. The store fields are now `fogCover` / `fogDarkening`.
- 2026-12-28 — Billboard timing: fogCover now rises linearly over 0.5s (was 0.3s power1.out, which hid ~90% of the view by 0.1s). Model: ~90% of the view hidden at 0.3s, all of it at 0.5s; menu still leaves at 0.3s; leave still 1.2s. File: app/utils/homeGardenTransition.js.
- 2026-12-28 — Retimed after "at 0.77 it's basically black": fogCover linear over 1.1s (whole view fog at about 0.9s), menu flag moved to 0.6s (about 80% covered), darkening shortened to 0.9–1.1s with power2.in, cover 1.05–1.2s. Leave still 1.2s.
- 2026-12-28 — Darkening now starts at 0.3s while the fog rolls in: fogDarkening 0.3–1.1s, power2.in (about 20% toward #111 at 0.77s, 40% at 0.9s). Fog cover, menu (0.6s) and cover (1.05–1.2s) unchanged.

**2026-12-31** — Fixed a gap in "the 404 shows no transition": a 404 at `/garden/<unknown>` matches the Note page's route, so its Home link played the Garden → home leave (0.35s wait, then home behind the dark fog). The transition plugin now plays nothing while the error page is showing (`useError()` in `app/plugins/framed-page-transition.client.ts`). Not checked in a browser.
