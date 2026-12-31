<script setup lang="ts">
import { TresCanvas, type TresRendererSetupContext } from '@tresjs/core'
import { WebGPURenderer } from 'three/webgpu'
import { markRaw, reactive, toValue, type Component } from 'vue'
import CameraParallax from './CameraParallax.vue'
import DragonAvaro from './dragon-avaro/DragonAvaroScene.vue'
import ForestGodrays from './forest-godrays/ForestGodraysScene.vue'
import MagicCardBackdrop from './MagicCardBackdrop.vue'
import ShowcaseCard from './ShowcaseCard.vue'
import WallOfMist from './wall-of-mist/WallOfMistScene.vue'
import { MAGIC_CARD_ENTRIES, type MagicCardEntry, type MagicCardSceneKey } from './MagicCardEntries'

// The cards on their parchment, each with a live scene in its art window. Client-only
// (pages/demos/magic-card.vue): every scene needs the browser and WebGPU. All the scenes
// start loading at once, and each card appears as soon as its own scene is ready (its
// <Suspense> resolves once the renderer, models, textures and splat are in); until then
// ShowcaseCard shows a placeholder in its place.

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

// Entry ids whose scene has resolved. A card with no scene has nothing to wait for.
const readySceneIds = reactive(new Set<string>())
const isSceneReady = (entry: MagicCardEntry) => !entry.scene || readySceneIds.has(entry.id)
const markSceneReady = (entry: MagicCardEntry) => readySceneIds.add(entry.id)
</script>

<template>
  <MagicCardBackdrop>
    <ShowcaseCard
      v-for="entry in MAGIC_CARD_ENTRIES"
      :key="entry.id"
      :card="entry.card"
      :frame="entry.frame"
      :ready="isSceneReady(entry)"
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
          <Suspense @resolve="markSceneReady(entry)">
            <component :is="SCENES_BY_KEY[entry.scene]" />
          </Suspense>
        </TresCanvas>
      </template>
    </ShowcaseCard>
  </MagicCardBackdrop>
</template>
