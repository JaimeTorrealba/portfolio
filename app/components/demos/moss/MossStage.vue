<script setup lang="ts">
import { OrbitControls } from '@tresjs/cientos'
import { TresCanvas, type TresRendererSetupContext } from '@tresjs/core'
import { NeutralToneMapping } from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { toValue } from 'vue'
import TheExperience from './MossScene.vue'

// The Moss scene, full window. Client-only (pages/demos/moss.vue): it needs WebGPU.
const createRenderer = (ctx: TresRendererSetupContext) =>
  new WebGPURenderer({
    canvas: toValue(ctx.canvas),
    alpha: true,
    antialias: true
  })

// Models are fitted to 4 m and float centred on the origin.
const lookAt: [number, number, number] = [0, 0, 0]
</script>

<template>
  <!-- Neutral tone mapping keeps the moss's greens true instead of washing them out. -->
  <TresCanvas
    window-size
    shadows
    clear-color="#8e9a93"
    :tone-mapping="NeutralToneMapping"
    :renderer="createRenderer"
  >
    <!-- A close near plane, so coming in close to the moss doesn't slice through it. -->
    <TresPerspectiveCamera
      :position="[3, 2.5, 9]"
      :fov="40"
      :near="0.02"
      :far="200"
      :look-at="lookAt"
    />
    <OrbitControls :target="lookAt" enable-damping :min-distance="0.5" :max-distance="40" />

    <Suspense>
      <TheExperience />
    </Suspense>
  </TresCanvas>
</template>
