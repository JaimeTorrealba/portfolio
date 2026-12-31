<script setup lang="ts">
import { TresCanvas, type TresRendererSetupContext } from '@tresjs/core'
import { WebGPURenderer } from 'three/webgpu'
import { markRaw, toValue, type Component } from 'vue'
import CameraParallax from './camera-parallax.vue'
import DragonAvaro from './dragon-avaro/index.vue'
import ForestGodrays from './forest-godrays/index.vue'
import ShowcaseCard from './showcase-card.vue'
import WallOfMist from './wall-of-mist/index.vue'
import { MAGIC_CARD_ENTRIES, type MagicCardSceneKey } from './magic-card-entries'

// The cards on their parchment, each with a live scene in its art window. Client-only
// (pages/demos/magic-card.vue): every scene needs the browser and WebGPU. Emits
// `scene-ready` once per scene, when its top-level awaits (renderer, models, textures,
// splat) have finished and its <Suspense> resolves; the page counts them for its loading
// screen.
const emit = defineEmits<{ 'scene-ready': [] }>()

// Every scene is built on node materials (the fog, the god rays, the splat), which need the
// WebGPU backend.
const createRenderer = (ctx: TresRendererSetupContext) =>
  new WebGPURenderer({
    canvas: toValue(ctx.canvas),
    alpha: true,
    antialias: true
  })

const SCENES_BY_KEY: Record<MagicCardSceneKey, Component> = {
  'forest-godrays': markRaw(ForestGodrays),
  'wall-of-mist': markRaw(WallOfMist),
  'dragon-avaro': markRaw(DragonAvaro)
}
</script>

<template>
  <div class="stage">
    <!-- Parchment backdrop, after stevenmonson's pen (https://codepen.io/stevenmonson/pen/VwzpQPd):
         a flat cream sheet with a brown inset burn, pushed around by turbulence so its
         edges and burn go ragged, with a lit fibre grain laid over the top. -->
    <svg class="parchment-defs" aria-hidden="true">
      <defs>
        <filter id="parchment-wavy">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="5" seed="1" />
          <feDisplacementMap in="SourceGraphic" scale="40" />
        </filter>
        <!-- Light raked across a noise height map, so the paper fibres catch it. -->
        <filter id="parchment-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.6 0.9" numOctaves="3" seed="4" />
          <feDiffuseLighting lighting-color="#fff6e0" surfaceScale="1.6">
            <feDistantLight azimuth="45" elevation="60" />
          </feDiffuseLighting>
        </filter>
      </defs>
    </svg>
    <div class="parchment" aria-hidden="true" />
    <svg class="parchment-grain" aria-hidden="true">
      <rect width="100%" height="100%" filter="url(#parchment-grain)" />
    </svg>

    <ShowcaseCard
      v-for="entry in MAGIC_CARD_ENTRIES"
      :key="entry.id"
      :card="entry.card"
      :frame="entry.frame"
    >
      <template #art="{ tilt }">
        <TresCanvas
          v-if="entry.scene && entry.camera"
          clear-color="#000"
          :renderer="createRenderer"
        >
          <TresPerspectiveCamera
            :position="entry.camera.position"
            :rotation-x="entry.camera.rotationX"
            :fov="entry.camera.fov"
          />
          <!-- Follows the card's tilt. It reads the camera's starting pose as its rest
               pose, so it has to come after the camera. -->
          <CameraParallax :tilt="tilt" v-bind="entry.camera.parallax" />
          <Suspense @resolve="emit('scene-ready')">
            <component :is="SCENES_BY_KEY[entry.scene]" />
          </Suspense>
        </TresCanvas>
      </template>
    </ShowcaseCard>
  </div>
</template>

<style scoped>
.stage {
  /* The one size every card derives from: everything inside is in cqw of this width, so
     capping it here is all the responsiveness the cards need. */
  --card-w: min(90vw, calc(90svh * 63 / 88), 480px);

  /* Side by side while they fit, stacked once they do not — and centred either way. */
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: center;
  justify-content: center;
  gap: 48px;
  min-height: 100svh;
  padding: 48px 16px;
  box-sizing: border-box;
  /* Shows through wherever the displaced parchment edge pulls in from the page edge. */
  background: #5a3a1c;
  /* The parchment layers are sized off the stage, so they grow with the page when the
     cards wrap onto more rows than the viewport holds. */
  position: relative;
  /* Lets the parchment layers sit at z-index -1 without falling behind the page. */
  isolation: isolate;
}

.parchment-defs {
  /* Not display: none — Firefox drops filters defined inside a hidden svg. */
  position: absolute;
  width: 0;
  height: 0;
}

.parchment,
.parchment-grain {
  position: absolute;
  z-index: -1;
  pointer-events: none;
}

.parchment {
  /* Inset so the displacement tears the edge into view instead of off-screen. */
  inset: 12px;
  background: #fffef0;
  box-shadow:
    0 0 125px #8f5922 inset,
    0 0 40px #3a220d inset;
  filter: url(#parchment-wavy);
}

.parchment-grain {
  inset: 0;
  width: 100%;
  height: 100%;
  mix-blend-mode: multiply;
  opacity: 0.35;
}
</style>
