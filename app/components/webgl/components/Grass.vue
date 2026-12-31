<script setup>
import { reactive, watch, onMounted, onUnmounted } from 'vue'
import { BufferAttribute, InstancedBufferGeometry, Sphere, Vector2, Vector3, Vector4 } from 'three'
import { useLoop } from '@tresjs/core'
import { MeshStandardNodeMaterial } from 'three/webgpu'
import { usePaneStore } from '@/stores/pane'
import { uniform } from 'three/tsl'
import { useMainStore } from '@/stores'
import { applyGrassNodes } from '@/components/webgl/grassMaterial'

const mainStore = useMainStore()
const tier = await mainStore.resolveGPUTier()

const getGrassCountSize = () => {
  switch (tier.tier) {
    case 0:
      return 3000
    case 1:
    case 2:
      return 3500
    case 3:
      return 4500
    default:
      return 6000
  }
}

const getGrassSegments = () => {
  switch (tier.tier) {
    case 0:
      return 6
    case 1:
    case 2:
      return 8
    case 3:
      return 12
    default:
      return 16
  }
}

const options = reactive({
  // grass
  grassSpeed: 0.5,
  grassMovement: 6,
  visible: true,
  grassHeight: 12,
  grassWidth: 0.75,
  // Canopy occlusion: how dark the blade goes at the root, and how far up the
  // blade the recovery to full light takes. aoHeight looks far too high until you
  // notice this mesh sits at y = -5 while Floor.vue's plane is at y = -2: the
  // bottom quarter of every blade is under the floor and never drawn. A curve that
  // finishes by 0.45 has already spent most of itself out of sight.
  aoFloor: 0.05,
  aoHeight: 0.8,
  // Wind, ported from the simon-grass demo. windScale is the one that decides
  // whether the field moves as one body: it is the spatial frequency of the noise,
  // so it sets how far apart two blades have to be before they disagree about the
  // wind. At 0.5 every blade sampled somewhere different and the field shimmered;
  // at 0.05 a whole stand shares a value and leans together.
  windScale: 0.05,
  windLean: 0.5,
  leanSpread: 1.25,
  // A prevailing wind: bias is the steady push, gust is how much the noise varies
  // it. Keeping bias > gust means the strength breathes but never reverses, so the
  // field always lies the same way instead of flapping back and forth.
  windBias: 0.45,
  windGust: 1.1,
  // Radians. 0 pushes along -Z (away from camera), PI/2 pushes along +X (right).
  windDirection: Math.PI * 0.5,
  // World units/sec that the gust fronts sweep along that direction.
  windTravel: 2.5
})

onMounted(() => {
  if (!window.location.href.includes('#debug')) return
  const store = usePaneStore()
  const pane = store.pane
  const folder = pane.addFolder({ title: 'Grass', expanded: false })
  folder.addBinding(options, 'visible')
  folder.addBinding(options, 'grassSpeed', { min: 0, max: 2, step: 0.01 })
  folder.addBinding(options, 'grassMovement', { min: 0, max: 20, step: 0.1 })
  folder.addBinding(options, 'grassHeight', { min: 1, max: 25, step: 0.5 })
  folder.addBinding(options, 'grassWidth', { min: 0.05, max: 1, step: 0.01 })

  const aoFolder = folder.addFolder({ title: 'Canopy AO' })
  aoFolder.addBinding(options, 'aoFloor', { min: 0, max: 1, step: 0.01 })
  aoFolder.addBinding(options, 'aoHeight', { min: 0.01, max: 1, step: 0.01 })

  const windFolder = folder.addFolder({ title: 'Wind' })
  // Low = the field moves as one, high = every blade for itself.
  windFolder.addBinding(options, 'windScale', { min: 0.005, max: 0.6, step: 0.005 })
  windFolder.addBinding(options, 'windLean', { min: 0, max: 5, step: 0.05 })
  windFolder.addBinding(options, 'windBias', { min: -1, max: 2, step: 0.01 })
  windFolder.addBinding(options, 'windGust', { min: 0, max: 2, step: 0.01 })
  windFolder.addBinding(options, 'windDirection', { min: 0, max: Math.PI * 2, step: 0.01 })
  windFolder.addBinding(options, 'windTravel', { min: 0, max: 20, step: 0.1 })
  windFolder.addBinding(options, 'leanSpread', { min: 0, max: 2, step: 0.01 })
})

const NUM_GRASS = getGrassCountSize()
const GRASS_SEGMENTS = getGrassSegments()
const GRASS_PATCH_SIZE = 10
// The patch is stretched along Z so a shallow field of blades covers the whole corridor
// the camera looks down. positionNode below reads the same constant.
const GRASS_FORWARD_SCALE = 10

const VERTICES = (GRASS_SEGMENTS + 1) * 2
const indices = []

for (let i = 0; i < GRASS_SEGMENTS; i++) {
  const vi = i + 2
  indices[i * 12 + 0] = vi + 0
  indices[i * 12 + 1] = vi + 1
  indices[i * 12 + 2] = vi + 2

  indices[i * 12 + 3] = vi + 2
  indices[i * 12 + 4] = vi + 1
  indices[i * 12 + 5] = vi + 3

  const fi = VERTICES + vi

  indices[i * 12 + 6] = fi + 2
  indices[i * 12 + 7] = fi + 1
  indices[i * 12 + 8] = fi + 0

  indices[i * 12 + 9] = fi + 3
  indices[i * 12 + 10] = fi + 1
  indices[i * 12 + 11] = fi + 2
}
const geo = new InstancedBufferGeometry()
geo.instanceCount = NUM_GRASS
geo.setIndex(indices)
geo.setAttribute('position', new BufferAttribute(new Float32Array(VERTICES * 2 * 3), 3))
// Blades reach GRASS_PATCH_SIZE in x, GRASS_PATCH_SIZE * GRASS_FORWARD_SCALE in z, and
// stand grassHeight tall. The old radius of 21 only ever covered the x spread, which left
// the mesh cullable while most of its blades were still on screen. 25 is the pane maximum
// for grassHeight, so this stays valid across the whole slider range without tracking it.
geo.boundingSphere = new Sphere(
  new Vector3(0, 0, 0),
  Math.hypot(GRASS_PATCH_SIZE, 25, GRASS_PATCH_SIZE * GRASS_FORWARD_SCALE) + 1
)

const material = new MeshStandardNodeMaterial()
material.transparent = true
material.depthWrite = true
material.lights = true

const uTime = uniform(0)
const uTimeMove = uniform(0)
const uGrassParams = uniform(
  new Vector4(GRASS_SEGMENTS, GRASS_PATCH_SIZE, options.grassWidth, options.grassHeight)
)

// x = root brightness, y = height fraction over which light recovers.
const uGrassAO = uniform(new Vector2(options.aoFloor, options.aoHeight))

// x = noise spatial scale, y = lean strength, z = per-blade lean spread,
// w = how fast gust fronts sweep along the wind direction.
const uWind = uniform(
  new Vector4(options.windScale, options.windLean, options.leanSpread, options.windTravel)
)
// x = steady push, y = gust variation, z = direction in radians.
const uWindMix = uniform(new Vector3(options.windBias, options.windGust, options.windDirection))
const uWindTime = uniform(0)

applyGrassNodes(material, { uTime, uTimeMove, uGrassParams, uGrassAO, uWind, uWindMix, uWindTime }, GRASS_FORWARD_SCALE)

uGrassParams.value.set(GRASS_SEGMENTS, GRASS_PATCH_SIZE, options.grassWidth, options.grassHeight)

watch(
  () => [options.grassWidth, options.grassHeight],
  () => {
    uGrassParams.value.set(
      GRASS_SEGMENTS,
      GRASS_PATCH_SIZE,
      options.grassWidth,
      options.grassHeight
    )
  }
)

watch(
  () => [options.aoFloor, options.aoHeight],
  () => {
    uGrassAO.value.set(options.aoFloor, options.aoHeight)
  }
)

watch(
  () => [options.windScale, options.windLean, options.leanSpread, options.windTravel],
  () => {
    uWind.value.set(options.windScale, options.windLean, options.leanSpread, options.windTravel)
  }
)

watch(
  () => [options.windBias, options.windGust, options.windDirection],
  () => {
    uWindMix.value.set(options.windBias, options.windGust, options.windDirection)
  }
)

onUnmounted(() => {
  geo.dispose()
  material.dispose()
})

const { onBeforeRender } = useLoop()

onBeforeRender(({ elapsed }) => {
  // Frozen at the uniforms' initial 0, which is a valid static grass field.
  if (mainStore.reducedMotion) return
  uTime.value = elapsed * options.grassSpeed
  uTimeMove.value = elapsed * options.grassMovement
  uWindTime.value = elapsed
})
</script>
<template>
  <TresMesh :geometry="geo" :position="[14.5, -5, 0]" :material :visible="options.visible" />
  <TresMesh :geometry="geo" :position="[-14.5, -5, 0]" :material :visible="options.visible" />
</template>
