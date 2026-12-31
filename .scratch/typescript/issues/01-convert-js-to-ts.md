# 01: Convert the JavaScript code to TypeScript

**What to build:** Move the rest of the project to TypeScript, so the whole codebase matches the rule in `CLAUDE.md` (new code is TS). The Demos, migrated from the old demos.jaimetorrealba.com repo on 2026-12-31, are already TS, apart from the Hair Mesh port. Everything else is still plain JS: about 60 `.js` files (app, server, shared, i18n, configs; `app/vendor/` excluded) and about 50 `.vue` files without `lang="ts"`.

**Blocked by:** none

**Status:** open

## Already in place (from the Demos migration)

- `typescript` and `typescript-eslint` are installed, and the root `tsconfig.json` references the configs Nuxt generates in `.nuxt/`.
- `eslint.config.js` applies the TypeScript rules to `.ts` and `.vue` files only, so the plain `.js` files don't get new lint findings before they are converted.
- `@types/three` is on 0.188, which ships typings for the Gaussian splat addons, so the demos repo's hand-written shim for them was dropped.

## Acceptance criteria

- [ ] Every `.js` file in `app/` (except `app/vendor/`), `server/`, `shared/` and `i18n/` is `.ts`, and every `.vue` file uses `<script setup lang="ts">`. Imports that name a `.js` file are updated.
- [ ] `nuxt.config.js`, `content.config.js` and `content.schema.js` are `.ts`. `nuxt.config` must still import only plain modules (see the 2026-12-19 entry in `mistakes.md`).
- [ ] Hair Mesh (`app/components/demos/hair-mesh/`) is converted, and its hand-written `main.d.ts` is deleted. The large data files in `hair-mesh/data/` can stay `.js` if typing them adds nothing.
- [ ] Props in the converted `.vue` files use `defineProps<…>()` types in place of runtime `{ type: … }` objects.
- [ ] A type check runs clean (`nuxt typecheck` or `vue-tsc --noEmit`; adding `vue-tsc` and a `typecheck` script is part of this ticket). Watch for the problem the demos repo pinned `@types/three` to 0.184 for: 0.186 broke type-checking of TresJS's array shorthand (`:position="[0, 1, 2]"`). Check whether it still happens with TresJS 5.13 and `@types/three` 0.188.
- [ ] Once nothing is left in JS, `eslint.config.js` applies the TypeScript rules to every file, and the "Kept off the plain .js files" comment goes.
- [ ] The `CLAUDE.md` note on the TypeScript migration is reduced to "This project uses TypeScript".

**Visual:** none
