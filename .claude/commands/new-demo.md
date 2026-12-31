---
description: Scaffold a new demo under /demos — scene, stage, page, list entry and messages — using the original WallOfMist scaffold structure
argument-hint: <demo name> e.g. "Drifting Shards" or drifting-shards
allowed-tools: Bash(ls:*), Bash(cat:*), Bash(mkdir:*), Bash(git status:*), Read, Edit, Write, Glob, Grep
---

Scaffold a new demo named: **$ARGUMENTS**

If no name was given, stop and ask for one. Do not invent a demo name.

Every demo on this site has the same parts: a scene component, a stage that owns the canvas,
a page under `/demos`, an entry in the Demos list and its texts in English and Spanish. The
templates below come from the original WallOfMist scaffold (carried over from the old
demos.jaimetorrealba.com repo) — use them as written.

## Step 1 — Derive the names

Accept "Drifting Shards", "drifting-shards" or "DriftingShards" and normalize to:

| Form | Example | Used for |
|---|---|---|
| kebab-case (slug) | `drifting-shards` | component folder, page file, URL `/demos/drifting-shards`, list entry, message key |
| PascalCase | `DriftingShards` | every file in the component folder: `DriftingShardsScene.vue`, `DriftingShardsStage.vue`, plain modules like `ShardField.ts` |
| Title | `Drifting Shards` | the English title in the messages |

Strip any trailing "View" or "Demo" the user may have typed. State the derived names before
creating anything.

## Step 2 — Preflight

```
ls app/pages/demos/ app/components/demos/
```

Also read `shared/demos.ts`. If the page, the component folder or the slug already exists,
**stop and report the collision**. Do not overwrite an existing demo and do not silently
pick a variant name.

## Step 3 — Scene

Create `app/components/demos/<slug>/<PascalName>Scene.vue`. This is `TheExperience`: it owns scene
content only, and carries a top-level `await` so the `<Suspense>` wrapper in the stage is
meaningful.

```vue
<script setup lang="ts">
import { isWebGPURenderer, useTresContext } from '@tresjs/core'
import { mix, uv, vec3 } from 'three/tsl'
import { MeshBasicNodeMaterial } from 'three/webgpu'
import { onUnmounted } from 'vue'

// Node materials only compile once the WebGPU backend is up, so wait for it.
// The top-level await is what makes the <Suspense> wrapper in the stage meaningful.
const { renderer } = useTresContext()
if (isWebGPURenderer(renderer.instance)) await renderer.instance.init()

const material = new MeshBasicNodeMaterial()
material.colorNode = mix(vec3(0.1, 0.1, 0.15), vec3(0.75, 0.5, 1.0), uv().y)

onUnmounted(() => material.dispose())
</script>

<template>
  <TresMesh :position="[0, 0, -2]" :material="material">
    <TresPlaneGeometry :args="[4, 3]" />
  </TresMesh>
</template>
```

## Step 4 — Stage

Create `app/components/demos/<slug>/<PascalName>Stage.vue`.

```vue
<script setup lang="ts">
import { OrbitControls } from '@tresjs/cientos'
import { TresCanvas, type TresRendererSetupContext } from '@tresjs/core'
import { WebGPURenderer } from 'three/webgpu'
import { toValue } from 'vue'
import TheExperience from './<PascalName>Scene.vue'

// The <Title> scene, full window. Client-only (pages/demos/<slug>.vue): it needs WebGPU.
const createRenderer = (ctx: TresRendererSetupContext) =>
  new WebGPURenderer({
    canvas: toValue(ctx.canvas),
    alpha: true,
    antialias: true
  })
</script>

<template>
  <TresCanvas window-size clear-color="#333" :renderer="createRenderer">
    <TresPerspectiveCamera :position="[0, 0, 5]" :look-at="[0, 0, 0]" />
    <OrbitControls />

    <TresMesh>
      <TresBoxGeometry :args="[1, 1, 1]" />
      <TresMeshBasicMaterial color="#c084fc" />
    </TresMesh>

    <Suspense>
      <TheExperience />
    </Suspense>

    <TresAmbientLight :intensity="0.2" />
    <TresDirectionalLight :position="[5, 5, 5]" :intensity="1" />
  </TresCanvas>
</template>
```

## Step 5 — Page

Create `app/pages/demos/<slug>.vue`. The stage loads on the client only; the rest of the
page is prerendered.

```vue
<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { definePageMeta } from '#imports'
import { useDemoPageHead } from '@/composables/demos/useDemoPageHead'

definePageMeta({ layout: 'demos' })
useDemoPageHead('<slug>')

// The scene needs the browser and WebGPU, so it only loads on the client.
const <PascalName>Stage = defineAsyncComponent(
  () => import('@/components/demos/<slug>/<PascalName>Stage.vue')
)
</script>

<template>
  <ClientOnly><<PascalName>Stage /></ClientOnly>
</template>
```

If the user gave an About text, add the About panel the way `pages/demos/snow.vue` does: a
`<DemoAboutPanel demo-id="<slug>">` from `@/components/demos/ui/DemoAboutPanel.vue` wrapping a
`<PascalName>About.vue` that reads its text from `i18n/messages/demos/<lang>/<camelSlug>.ts`, wired into
`i18n/messages/en.ts` and `es.ts` like `snow`.

## Step 6 — List entry and texts

1. Add `{ slug: '<slug>' }` to `demos` in `shared/demos.ts`, in alphabetical order. No
   `image` yet: the list shows a generated placeholder card until one is set (a WebP about
   800px tall under `public/demos/assets/cards/`).
2. Add `'<slug>': { title, description }` to `list` in both
   `i18n/messages/demos/en/common.ts` and `i18n/messages/demos/es/common.ts`. Ask for the
   description if the user gave none; do not invent one. The Spanish copy is a draft for
   the user to review — say so.
3. Bump `site.updated` in `shared/profile.ts` to today's date: the home page's hidden layer
   lists every demo.

The prerender list, the sitemap, llms.txt and the home page's text layer all read
`shared/demos.ts`, so nothing else needs editing.

## Conventions these templates encode

- **The stage owns the frame, the scene owns the content.** Canvas, renderer, camera,
  `OrbitControls` and lights live in the stage. Scene objects live in `<PascalName>Scene.vue`. Every file in `app/components/demos/` is PascalCase, plain `.ts` modules too.
- **New code is TypeScript** (`CLAUDE.md`).
- **Imports are explicit, through `@/`.** `nuxt.config.ts` keeps `components/demos/` out of
  Nuxt's component auto-registration, because the demo folders hold plain `.ts` modules too.
- **Assets** go in `public/demos/assets/<slug>/`, never `public/demos/<slug>/`: that prefix
  is the page's URL.
- **Node materials are built imperatively** and bound with `:material`. The Tres catalogue
  comes from `three`'s exports, so `<TresMeshBasicNodeMaterial>` will not resolve as a tag.
- **`WebGPURenderer` is passed as a factory**, `(ctx) => new WebGPURenderer(...)`, not an
  instance. TresJS calls it with a `TresRendererSetupContext`.
- **Tweakpane**: use `useTweakpane` from `@/composables/demos/useTweakpane` (one shared pane,
  shown with `#debug` unless a folder asks for `alwaysVisible`).

## Step 7 — Report, and stop

List the files created and edited, and the URL `/demos/<slug>`. Then **stop**.

Per `CLAUDE.md`: do not run a type check, lint, build or dev server to confirm the scaffold,
and do not open a browser. Verification is the user's manual step via `/verify`.

If the user asked for specific demo content along with the name, build that into `<PascalName>Scene.vue`
instead of the placeholder gradient plane — the scaffold is a starting point, not a
constraint.
