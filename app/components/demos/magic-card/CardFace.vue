<script setup lang="ts">
import 'keyrune/css/keyrune.min.css'
import 'mana-font/css/mana.min.css'
import './MagicCardFonts.css'
import { computed, useId } from 'vue'
import CardFaceInfo from './CardFaceInfo.vue'
import CardFacePowerToughness from './CardFacePowerToughness.vue'
import CardFaceRules from './CardFaceRules.vue'
import CardGrainFilter from './CardGrainFilter.vue'
import CardNoiseLayer from './CardNoiseLayer.vue'
import type { MagicCard } from './MagicCardTypes'
import { MODERN_FRAME_PALETTES, PALE_GRAIN } from './ModernFramePalettes'

// A modern-frame (M15-style) Magic card face, built entirely from text and CSS so
// every word on it can be changed from data. Mana symbols, the set symbol and the
// artist brush come from the mana-font and keyrune icon fonts rather than images.
//
// Every measurement below is in cqw — percent of the card's own width — which makes
// the layout a pure function of that width: the card scales down as a whole and
// nothing inside it ever reflows. The numbers were taken off a 672 × 936 scan of a
// real card, so 1cqw is 6.72 px of that reference.

const props = defineProps<{ card: MagicCard }>()

// Filter ids are document-global, so they are namespaced per instance to let
// several cards share a page without picking up each other's noise.
const uid = useId()
const frameNoise = `${uid}-frame-noise`
const paleNoise = `${uid}-pale-noise`

const color = computed(() => props.card.color ?? 'blue')
const palette = computed(() => MODERN_FRAME_PALETTES[color.value])
const faceStyle = computed(() => ({
  ...palette.value.cssVars,
  ...(props.card.rulesSize ? { '--rules-size': `${props.card.rulesSize}cqw` } : {})
}))
</script>

<template>
  <article class="card-face" :style="faceStyle">
    <!-- Shared noise filters, drawn by each CardNoiseLayer below. -->
    <svg class="defs" aria-hidden="true">
      <defs>
        <CardGrainFilter
          :id="frameNoise"
          :frequency="palette.grain.frequency"
          :octaves="4"
          :seed="7"
          :light="palette.grain.light"
          :dark="palette.grain.dark"
        />
        <CardGrainFilter
          :id="paleNoise"
          frequency="0.01 0.045"
          :octaves="3"
          :seed="3"
          :light="PALE_GRAIN"
        />
      </defs>
    </svg>

    <div class="frame">
      <CardNoiseLayer class="noise--frame" view-box="0 0 618 840" :filter-id="frameNoise" />

      <header class="bar">
        <CardNoiseLayer view-box="0 0 598 56" :filter-id="paleNoise" />
        <h2 class="name">{{ card.name }}</h2>
        <span class="cost">
          <i
            v-for="(symbol, index) in card.cost"
            :key="index"
            class="ms ms-cost ms-shadow"
            :class="`ms-${symbol}`"
          />
        </span>
      </header>

      <div class="art-window">
        <!-- Reserved for the card art; the Tres scene fills this slot later. -->
        <slot name="art"><div class="art" /></slot>
      </div>

      <div class="bar bar--type">
        <CardNoiseLayer view-box="0 0 598 52" :filter-id="paleNoise" />
        <span class="type-line">{{ card.typeLine }}</span>
        <i class="ss set-symbol" :class="[`ss-${card.setCode}`, `ss-${card.rarity}`]" />
      </div>

      <div class="text-box">
        <CardNoiseLayer view-box="0 0 578 275" :filter-id="paleNoise" />
        <CardFaceRules :rules="card.rules" :flavor="card.flavor" />
      </div>
    </div>

    <CardFacePowerToughness
      v-if="card.power !== undefined && card.toughness !== undefined"
      :power="card.power"
      :toughness="card.toughness"
      :noise-filter-id="paleNoise"
    />

    <CardFaceInfo :card="card" />
  </article>
</template>

<style scoped>
.card-face {
  /* The frame colours come from ModernFramePalettes.ts as inline variables. */
  --border: #171314;
  --ink: #111;

  container-type: inline-size;
  position: relative;
  width: 100%;
  aspect-ratio: 63 / 88;
  overflow: hidden;
  border-radius: inherit;
  background: var(--border);
  color: var(--ink);
}

.defs {
  /* Not display: none — Firefox drops filters defined inside a hidden svg. */
  position: absolute;
  width: 0;
  height: 0;
}

.noise {
  opacity: 0.55;
}

.noise--frame {
  opacity: 0.7;
}

/* Everything stacked on top of a noise layer needs its own stacking position. */
.bar > :not(.noise) {
  position: relative;
}

/* --- Blue frame ----------------------------------------------------------- */

.frame {
  position: absolute;
  top: 4cqw;
  left: 4cqw;
  width: 92cqw;
  height: 125cqw;
  display: grid;
  grid-template-rows: 8.3cqw 63.2cqw 7.7cqw 40.9cqw;
  row-gap: 0.4cqw;
  padding: 2.25cqw 1.5cqw 0;
  border-radius: 2.5cqw 2.5cqw 0.8cqw 0.8cqw;
  background: linear-gradient(
    172deg,
    var(--frame-light),
    var(--frame-mid) 38%,
    var(--frame-deep) 68%,
    var(--frame-light)
  );
  box-shadow: inset 0 0 0 0.25cqw var(--frame-edge);
}

/* --- Title and type bars -------------------------------------------------- */

.bar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1cqw;
  padding: 0 1.8cqw 0 2.9cqw;
  overflow: hidden;
  border-radius: 2.6cqw / 50%;
  background: linear-gradient(var(--pale-top), var(--pale-bottom));
  box-shadow:
    0 0 0 0.35cqw var(--bar-outline),
    inset 0 0.35cqw 0 #ffffffb0,
    inset 0 -0.35cqw 0 var(--pale-shade);
}

.name,
.type-line {
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  font-family: 'Vollkorn', Georgia, serif;
  font-weight: 700;
  font-size: 5cqw;
  line-height: 1;
  color: var(--ink);
}

.type-line {
  font-size: 4.6cqw;
}

.cost {
  display: flex;
  gap: 0.35cqw;
  font-size: 2.95cqw;
}

.set-symbol {
  font-size: 4.8cqw;
}

/* --- Art window ----------------------------------------------------------- */

.art-window {
  position: relative;
  margin: 0 1.5cqw;
  overflow: hidden;
  background: #000;
  box-shadow: 0 0 0 0.3cqw var(--art-outline);
}

.art {
  width: 100%;
  height: 100%;
  background: #000;
}

/* --- Text box ------------------------------------------------------------- */

.text-box {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin: 0 1.5cqw;
  padding: 0 3cqw 0 1.6cqw;
  overflow: hidden;
  background: var(--pale-box);
  box-shadow:
    0 0 0 0.3cqw var(--box-outline),
    inset 0 0.5cqw 0.8cqw #0000002a;
}
</style>
