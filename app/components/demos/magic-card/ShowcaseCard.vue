<script setup lang="ts">
import { computed, reactive, useTemplateRef } from 'vue'
import { useI18n } from '#imports'
import Card3D from './Card3D.vue'
import CardFace from './CardFace.vue'
import CardFullscreenButton from './CardFullscreenButton.vue'
import ClassicCardFace from './ClassicCardFace.vue'
import MagicCardPlaceholder from './MagicCardPlaceholder.vue'
import type { MagicCard } from './MagicCardTypes'
import { useArtFullscreen } from './UseArtFullscreen'
import { useCardExpand } from './UseCardExpand'
import { useCardReveal } from './UseCardReveal'

// One interactive card on the page: the tilt, the expand over a dimmed page (click, Enter or
// Space) and the fullscreen art (double click, or the button shown while expanded). What
// goes in the art window is the consumer's — it arrives through the `art` slot, which is
// handed the pointer offset to steer a camera by. Until `ready` (the art's scene has loaded)
// the card is rendered but hidden behind a placeholder, so its scene can load.

const props = withDefaults(
  defineProps<{ card: MagicCard; frame?: 'modern' | 'classic'; ready?: boolean }>(),
  { frame: 'modern', ready: true }
)

const face = computed(() => (props.frame === 'classic' ? ClassicCardFace : CardFace))

defineSlots<{ art(props: { tilt: { x: number; y: number } }): unknown }>()

const { t } = useI18n()

const root = useTemplateRef<HTMLElement>('root')
const isRevealed = useCardReveal(() => props.ready)
const { expanded, expandFrom, toggleExpandedOnClick, toggleExpandedOnKey } = useCardExpand(root)

// Mutated in place rather than replaced, so a camera reading it each frame sees the new
// offset without every mousemove re-rendering the slot.
const tilt = reactive({ x: 0, y: 0 })

const artFullscreen = useTemplateRef<HTMLElement>('art-fullscreen')
const { toggleFullscreen, followCardTilt, followScreenPointer, keepClickInFullscreen } = useArtFullscreen(
  artFullscreen,
  tilt
)
</script>

<template>
  <div
    ref="root"
    class="showcase-card"
    :class="{ 'is-expanded': expanded, 'is-loading': !isRevealed }"
    :style="expandFrom"
  >
    <Transition name="placeholder">
      <MagicCardPlaceholder v-if="!isRevealed" class="showcase-card__placeholder" :name="card.name" />
    </Transition>

    <div v-if="expanded" class="overlay" @click="expanded = false" />

    <!-- Expanded, the card stops leaning and scaling — a full-screen card tipping toward
         you would run off the edges — but it keeps reporting the pointer, so the camera
         parallax carries on inside the art. Inert while hidden behind the placeholder. -->
    <Card3D
      :class="{ 'is-expanded': expanded }"
      role="button"
      tabindex="0"
      :aria-label="t('demos.magicCard.card.label', { name: card.name })"
      :aria-expanded="expanded"
      :inert="!isRevealed || undefined"
      :tilt="expanded ? 0 : 2"
      :scale="expanded ? 1 : 1.07"
      @click="toggleExpandedOnClick"
      @keydown="toggleExpandedOnKey"
      @tilt="followCardTilt"
    >
      <component :is="face" :card="card">
        <template #art>
          <div
            ref="art-fullscreen"
            class="art-fullscreen"
            @dblclick="toggleFullscreen"
            @click="keepClickInFullscreen"
            @mousemove="followScreenPointer"
          >
            <slot name="art" :tilt="tilt" />
          </div>
        </template>
      </component>
    </Card3D>

    <CardFullscreenButton v-if="expanded" @click="toggleFullscreen" />
  </div>
</template>

<style scoped>
/* Sized like the card it holds, and it keeps that size while the card is pinned to the
   centre of the screen, so the rest of the row does not close up behind it. */
.showcase-card {
  /* The resting width, captured before an expanded card overrides --card-w for itself —
     it is where the grow animation starts from. */
  --rest-w: var(--card-w);

  display: grid;
  width: var(--card-w);
  aspect-ratio: 63 / 88;
}

/* The placeholder and the card share the one cell; the card fades in as the placeholder
   fades out over it. */
.showcase-card :deep(.card-3d-scene),
.showcase-card__placeholder {
  grid-area: 1 / 1;
}

.showcase-card__placeholder {
  z-index: 1;
}

.showcase-card :deep(.card-3d-scene) {
  transition: opacity 400ms ease-out;
}

.showcase-card.is-loading :deep(.card-3d-scene) {
  opacity: 0;
}

.placeholder-leave-active {
  transition: opacity 400ms ease-out;
}

.placeholder-leave-to {
  opacity: 0;
}

/* Lifted as a whole so its overlay covers the other cards on the page, not just the page. */
.showcase-card.is-expanded {
  position: relative;
  z-index: 1;
}

/* The card lives inside Card3D, so it needs :deep() to be reached from here. */
.showcase-card :deep(.card-3d) {
  width: var(--card-w);
  aspect-ratio: 63 / 88;
  /* Real cards have a 3 mm corner on a 63 mm width. */
  border-radius: calc(var(--card-w) * 0.047);
  overflow: hidden;
  box-shadow: 0 1px 5px #00000099;
  cursor: zoom-in;
}

.showcase-card :deep(.card-3d[data-tilting]) {
  box-shadow: 0 5px 20px 5px #00000044;
}

/* Dark on the parchment, cream once expanded over the dark overlay. */
.showcase-card :deep(.card-3d:focus-visible) {
  outline: 3px solid #1e1208;
  outline-offset: 4px;
}

.showcase-card :deep(.card-3d.is-expanded:focus-visible) {
  outline-color: #fffef0;
}

/* --- Expanded ------------------------------------------------------------- */

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1;
  background: #000000c0;
  cursor: zoom-out;
  animation: overlay-in 400ms ease-out;
}

/* The perspective wrapper is its own stacking context, so it is the one lifted over the
   overlay — and the one pinned to the centre of the screen. */
.showcase-card.is-expanded :deep(.card-3d-scene) {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 2;
  translate: -50% -50%;
  animation: card-fly 500ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Everything inside is in cqw, so the card scales with its width rather than reflowing,
   and the art canvas follows the resize. Keyframe animations rather than transitions:
   Card3D drives transition-duration inline, and with no animation on the way back the
   collapse is instant. The fly and the grow share a duration and easing, so they land
   together. */
.showcase-card :deep(.card-3d.is-expanded) {
  --card-w: min(100vw - 32px, calc((100svh - 32px) * 63 / 88));

  cursor: zoom-out;
  box-shadow: 0 10px 60px 10px #00000088;
  animation: card-grow 500ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* TresCanvas only resizes once its parent's size has stopped changing for 10 ms, and
   renderer.setSize() pins the canvas to that size in inline px — so mid-grow the art sat
   at its old size. The art window's aspect never changes (it is all cqw), so stretching
   the canvas to fill it is distortion-free; it is just soft until the grow settles and
   Tres re-renders at the new resolution. !important is what outranks the inline px. */
.showcase-card :deep(.art-window canvas) {
  width: 100% !important;
  height: 100% !important;
}

/* --- Fullscreen art ------------------------------------------------------- */

.art-fullscreen {
  width: 100%;
  height: 100%;
  background: #000;
}

/* The browser already sizes a fullscreen element to the screen; this only drops the card's
   zoom cursors, which mean nothing once the card is out of sight. */
.art-fullscreen:fullscreen {
  cursor: default;
}

@keyframes card-grow {
  from {
    width: var(--rest-w);
  }
}

@keyframes card-fly {
  from {
    translate: calc(-50% + var(--from-x)) calc(-50% + var(--from-y));
  }
}

@keyframes overlay-in {
  from {
    opacity: 0;
  }
}
</style>
