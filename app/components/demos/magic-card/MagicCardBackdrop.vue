<script setup lang="ts">
import './MagicCardFonts.css'

// The parchment the cards sit on, and the row that lays them out. Plain markup, so it can
// render on the server: pages/demos/magic-card.vue shows it with placeholder cards
// (MagicCardStageFallback.vue) until the real stage has loaded in the browser. Imports the
// card fonts, so they start loading from the first paint.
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

    <slot />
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
