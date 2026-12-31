<script setup lang="ts">
import { OrbitControls } from '@tresjs/cientos'
import { TresCanvas, type TresRendererSetupContext } from '@tresjs/core'
import { AgXToneMapping } from 'three'
import { WebGPURenderer } from 'three/webgpu'
import { toValue } from 'vue'
import TheExperience from './SnowScene.vue'

// The Snow scene, full window. Client-only (pages/demos/snow.vue): it needs WebGPU.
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
  <!-- AgX keeps bright snow white instead of letting it clip to flat or skew yellow. -->
  <TresCanvas
    window-size
    shadows
    clear-color="#c3ccd6"
    :tone-mapping="AgXToneMapping"
    :renderer="createRenderer"
  >
    <!-- A close near plane, so coming in close to the snow doesn't slice through it. -->
    <TresPerspectiveCamera
      :position="[5.5, 3, 8]"
      :fov="40"
      :near="0.02"
      :far="200"
      :look-at="lookAt"
    />
    <OrbitControls :target="lookAt" enable-damping :min-distance="1" :max-distance="40" />

    <Suspense>
      <TheExperience />
    </Suspense>
  </TresCanvas>
</template>
