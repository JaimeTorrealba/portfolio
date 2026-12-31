<script setup lang="ts">
// Adapted from Vue Bits' CircularCarousel (https://vue-bits.dev/components/circular-carousel),
// MIT + Commons Clause, © David Haz. Logic lives in the sibling modules.
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, watch, type ComponentPublicInstance } from 'vue'
import { clamp } from './CarouselMath'
import { startCarouselLoop } from './CarouselLoop'
import { createCarouselRuntime } from './CarouselRuntime'
import { createFaceStyles } from './CarouselFaceStyles'
import type { CircularCarouselProps } from './CarouselTypes'
import { useCarouselInput } from './UseCarouselInput'
import { useShownItems, watchItemSources } from './UseCarouselItems'
import { useCarouselLabels } from './UseCarouselLabels'
import { useCarouselLayout, usePrefersReducedMotion } from './UseCarouselLayout'
import { useCarouselPause } from './UseCarouselPause'

const props = withDefaults(defineProps<CircularCarouselProps>(), {
  preset: 'cylinder',
  intro: 'rise',
  cardWidth: 220,
  aspectRatio: 1,
  gap: 25,
  autoplay: 'drift',
  speed: 14,
  interval: 3,
  direction: 'left',
  draggable: true,
  momentum: 0.6,
  snap: true,
  pauseOnHover: true,
  focusOnClick: true,
  parallax: 0.3,
  stretch: 0.5,
  depthFade: 0.55,
  fadeColor: '#000000',
  innerShade: 0.6,
  cornerRadius: 12,
  captions: false,
  cardTitles: false,
  className: ''
})

const reduced = usePrefersReducedMotion()
const items = useShownItems(props)
const { shownItems, leavingItems } = items
const { count, shape, layout, axis, tiltValue, cardW, cardH, along, radius, faces, settings } = useCarouselLayout(
  props,
  shownItems,
  reduced
)

const dragSign = computed(() => (layout.value.inward ? -1 : 1))
const directionSign = computed(() => (props.direction === 'right' ? 1 : -1) * dragSign.value)
const runtime = createCarouselRuntime(settings, directionSign.value)
const { t, getSlideLabel, announcement, announceFrontItem } = useCarouselLabels(runtime, count)
const { isPaused, togglePaused, holdOnKeyboardFocus, releaseOnFocusLeave } = useCarouselPause(runtime)

const ready = ref(false)
const active = ref(0)
let activeIndex = 0
const syncActiveIndex = (index: number) => {
  if (index === activeIndex) return
  activeIndex = index
  active.value = index
  announceFrontItem(shownItems.value[index], index)
  props.onChange?.(index)
}

watchItemSources(runtime, items, ready)

watch(directionSign, (value) => {
  runtime.state.dir = value
  runtime.wake()
})

const rootRef = ref<HTMLDivElement | null>(null)
const stageRef = ref<HTMLDivElement | null>(null)
const cameraRef = ref<HTMLDivElement | null>(null)
const ringRef = ref<HTMLDivElement | null>(null)
const setCardRef = (element: Element | ComponentPublicInstance | null, index: number) => {
  runtime.cardRefs[index] = element as HTMLDivElement | null
}

const input = useCarouselInput({ props, runtime, rootRef, shownItems, getActiveIndex: () => activeIndex })
const { dragging } = input

let teardown: () => void = () => {}
onMounted(() => {
  const [root, stage, camera, ring] = [rootRef.value, stageRef.value, cameraRef.value, ringRef.value]
  if (!root || !stage || !camera || !ring) return
  const elements = { root, stage, camera, ring }
  teardown = startCarouselLoop({ runtime, elements, ready, syncActiveIndex, onWheel: input.handleWheel })
})
onBeforeUnmount(() => teardown())

watch(
  [radius, cardW, cardH, tiltValue, () => props.perspective, () => props.preset, () => props.captions, count],
  () => {
    runtime.measureStage()
    runtime.wake()
  },
  { flush: 'post' }
)
watch(settings, () => runtime.wake(), { flush: 'post' })
onUpdated(() => runtime.wake())

const { tileStyle, frameStyle, photoStyle } = createFaceStyles({ axis, cardW, cardH, along })

const currentItem = computed(() => shownItems.value[active.value] || shownItems.value[0])
const activeDigits = computed(() =>
  String(active.value + 1)
    .padStart(2, '0')
    .split('')
)
const REEL = '0123456789'.split('')

const rootStyle = computed(() => ({
  '--cc-fade': props.fadeColor,
  '--cc-radius': `${Math.max(0, props.cornerRadius)}px`,
  '--cc-inner': (1 - clamp(props.innerShade, 0, 1)).toFixed(3)
}))
</script>

<template>
  <div
    ref="rootRef"
    :class="['circular-carousel', className]"
    :style="[style, rootStyle]"
    role="region"
    :aria-roledescription="t('demos.carousel.roleDescription')"
    :aria-label="t('demos.carousel.label')"
    tabindex="0"
    :data-axis="axis"
    :data-shape="shape"
    :data-ready="ready ? '' : undefined"
    :data-draggable="draggable ? '' : undefined"
    :data-dragging="dragging ? '' : undefined"
    @pointerdown="input.handlePointerDown"
    @pointermove="input.handlePointerMove"
    @pointerup="input.releasePointer"
    @pointercancel="input.releasePointer"
    @pointerenter="input.handlePointerEnter"
    @pointerleave="input.handlePointerLeave"
    @click="input.handleClick"
    @keydown="input.handleKeyDown"
    @focusin="holdOnKeyboardFocus"
    @focusout="releaseOnFocusLeave"
  >
    <div class="circular-carousel__view">
      <div ref="stageRef" class="circular-carousel__stage">
        <div ref="cameraRef" class="circular-carousel__camera">
          <div ref="ringRef" class="circular-carousel__ring">
            <div
              v-for="(item, index) in shownItems"
              :key="index"
              :ref="(element) => setCardRef(element, index)"
              class="circular-carousel__card"
              :data-cc-index="index"
              role="group"
              :aria-roledescription="t('demos.carousel.slideRoleDescription')"
              :aria-label="getSlideLabel(item, index)"
            >
              <div
                v-for="face in faces"
                :key="`${face.back ? 'b' : 'f'}${face.tile.index}`"
                class="circular-carousel__tile"
                :style="tileStyle(face.tile, face.back)"
                aria-hidden="true"
              >
                <div class="circular-carousel__frame" :style="frameStyle(face.tile, face.back)">
                  <img
                    class="circular-carousel__photo"
                    :src="item.src"
                    alt=""
                    draggable="false"
                    decoding="async"
                    :style="photoStyle(face.tile, face.back)"
                  />
                  <img
                    v-if="leavingItems && leavingItems.items[index]"
                    :key="`leaving-${leavingItems.id}`"
                    class="circular-carousel__photo circular-carousel__photo--leaving"
                    :src="leavingItems.items[index].src"
                    alt=""
                    draggable="false"
                    decoding="async"
                    :style="{
                      ...photoStyle(face.tile, face.back),
                      animationDelay: `${Math.round(leavingItems.delays[index] ?? 0)}ms`
                    }"
                  />
                  <div v-if="face.back" class="circular-carousel__inner" />
                  <!-- Sized and offset like the photo, so the title slices across curved strips. -->
                  <div
                    v-if="cardTitles && item.title && !face.back"
                    class="circular-carousel__card-title"
                    :style="photoStyle(face.tile, face.back)"
                  >
                    <span>{{ item.title }}</span>
                  </div>
                  <div class="circular-carousel__shade" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="captions && currentItem" class="circular-carousel__caption" aria-hidden="true">
      <span :key="active" class="circular-carousel__title">
        {{ currentItem.title || currentItem.alt }}
        <span v-if="currentItem.subtitle" class="circular-carousel__subtitle">{{ currentItem.subtitle }}</span>
      </span>
      <span class="circular-carousel__count">
        <span class="circular-carousel__digits">
          <span v-for="(digit, index) in activeDigits" :key="index" class="circular-carousel__digit">
            <span class="circular-carousel__reel" :style="{ transform: `translateY(${-Number(digit) * 10}%)` }">
              <span v-for="n in REEL" :key="n">{{ n }}</span>
            </span>
          </span>
        </span>
        <span class="circular-carousel__slash">/</span>
        <span>{{ String(count).padStart(2, '0') }}</span>
      </span>
    </div>
    <!-- Holds the autoplay until pressed again (UseCarouselPause.ts). Gone when there is no
         autoplay, as under reduced motion. Its pointerdown stops here, so it never starts a drag. -->
    <button
      v-if="settings.autoplay !== 'off'"
      type="button"
      class="circular-carousel__pause"
      @pointerdown.stop
      @click.stop="togglePaused"
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path v-if="isPaused" d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        <path v-else d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
      </svg>
      <span>{{ isPaused ? t('demos.carousel.play') : t('demos.carousel.pause') }}</span>
    </button>
    <div class="circular-carousel__live" aria-live="polite" aria-atomic="true">{{ announcement }}</div>
  </div>
</template>

<style src="./CircularCarousel.css"></style>
<style src="./CircularCarouselCardTitle.css"></style>
<style src="./CircularCarouselPause.css"></style>
