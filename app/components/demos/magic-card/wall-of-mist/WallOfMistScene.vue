<script setup lang="ts">
import { useTresContext } from '@tresjs/core'
import { EquirectangularReflectionMapping } from 'three'
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js'
import { WebGPURenderer } from 'three/webgpu'
import { onUnmounted } from 'vue'
import { createDemoGltfLoader } from '@/utils/demos/demoGltf'
import SmokeBanks from './SmokeBanks.vue'
import VolumetricFog from './VolumetricFog.vue'

const { renderer, scene } = useTresContext()

// The model is Draco-compressed with KHR_texture_basisu textures.
const gltfLoader = createDemoGltfLoader()

// KTX2 reads the transcode target off the live backend, so it has to be up before
// anything loads. The await is what makes the view's <Suspense> wrapper meaningful.
const rendererInstance = renderer.instance
if (rendererInstance instanceof WebGPURenderer) {
  await rendererInstance.init()
  gltfLoader.ktx2.detectSupport(rendererInstance)
}

const { scene: model } = await gltfLoader.loader.loadAsync('/demos/assets/magic-card/WallOfMist/MTGWallOfMist.glb')

const envMap = await new EXRLoader().loadAsync(
  '/demos/assets/magic-card/WallOfMist/cloudy-sky-over-the-sea_1K_c8cc5897-1bb2-445a-8563-e094a4c2dfb6.exr'
)
envMap.mapping = EquirectangularReflectionMapping
scene.value.environment = envMap
scene.value.background = envMap

onUnmounted(() => {
  scene.value.environment = null
  scene.value.background = null
  envMap.dispose()
  gltfLoader.dispose()
})
</script>

<template>
  <primitive :object="model" />

  <SmokeBanks />

  <VolumetricFog />
</template>
