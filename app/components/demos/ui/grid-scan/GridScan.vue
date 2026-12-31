<script setup lang="ts">
// Adapted from Vue Bits' GridScan (https://vue-bits.dev/backgrounds/grid-scan),
// MIT + Commons Clause, © David Haz. Logic lives in the sibling modules.
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { startGridScanLoop } from './GridScanLoop'
import { clamp } from './GridScanScene'
import type { GridScanProps, GridScanSettings } from './GridScanTypes'
import { useMainStore } from '@/stores'

const LINE_STYLES: Record<string, number> = { solid: 0, dashed: 1, dotted: 2 }

const props = withDefaults(defineProps<GridScanProps>(), {
  cells: 8,
  lineThickness: 1,
  lineStyle: 'solid',
  depth: 3,
  depthFade: 0.6,
  parallax: 1,
  points: true,
  reflection: 0.35,
  shading: 0.7,
  scanDirection: 'forward',
  scanDuration: 2.4,
  scanDelay: 1.6,
  scanWidth: 1,
  trail: 0.5,
  glow: 0.6,
  autoScan: true,
  interactive: true,
  clickEffect: 'ping',
  intro: true,
  lightMode: false,
  className: ''
})

const store = useMainStore()

const settings = computed<GridScanSettings>(() => ({
  linesColor: props.linesColor ?? (props.lightMode ? '#d3d7d3' : '#4a4f4b'),
  scanColor: props.scanColor ?? (props.lightMode ? '#0284c7' : '#7dd3fc'),
  cells: clamp(props.cells, 2, 40),
  thickness: clamp(props.lineThickness, 0.5, 4),
  style: LINE_STYLES[props.lineStyle] ?? 0,
  depth: clamp(props.depth, 0.5, 12),
  depthFade: clamp(props.depthFade, 0, 1),
  parallax: clamp(props.parallax, 0, 3),
  points: props.points,
  reflection: clamp(props.reflection, 0, 1),
  shading: clamp(props.shading, 0, 1),
  direction: props.scanDirection,
  duration: clamp(props.scanDuration, 0.3, 20),
  delay: clamp(props.scanDelay, 0, 30),
  scanWidth: clamp(props.scanWidth, 0.2, 5),
  trail: clamp(props.trail, 0, 1),
  glow: clamp(props.glow, 0, 1.5),
  autoScan: props.autoScan,
  interactive: props.interactive,
  clickEffect: props.clickEffect,
  intro: props.intro,
  lightMode: props.lightMode,
  reducedMotion: store.reducedMotion,
  dpr: props.dpr
}))

const containerRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
let loop: ReturnType<typeof startGridScanLoop> = null

watch(settings, () => loop?.wake())

onMounted(() => {
  const container = containerRef.value
  const canvas = canvasRef.value
  const gl = canvas?.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false
  })
  if (!container || !canvas || !gl) return
  loop = startGridScanLoop({ container, canvas, gl, settings })
})

onUnmounted(() => {
  loop?.teardown()
  loop = null
})
</script>

<template>
  <div ref="containerRef" :class="['grid-scan', className].filter(Boolean).join(' ')" :style="style">
    <canvas ref="canvasRef" class="grid-scan-canvas" aria-hidden="true" />
  </div>
</template>

<style>
.grid-scan {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.grid-scan-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}
</style>
