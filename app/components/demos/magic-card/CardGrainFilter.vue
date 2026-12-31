<script setup lang="ts">
// One SVG noise filter for a card face's textured surfaces. Turbulence feeds a light
// layer where the noise peaks; with `dark` set, a dark layer where it dips is merged
// under it. Render inside the face's <defs>.
defineProps<{
  id: string
  frequency: string
  octaves: number
  seed: number
  light: string
  dark?: string
}>()
</script>

<template>
  <filter :id="id" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence
      type="fractalNoise"
      :baseFrequency="frequency"
      :numOctaves="octaves"
      :seed="seed"
      result="noise"
    />
    <feColorMatrix in="noise" result="light" type="matrix" :values="light" />
    <template v-if="dark">
      <feColorMatrix in="noise" result="dark" type="matrix" :values="dark" />
      <feMerge>
        <feMergeNode in="dark" />
        <feMergeNode in="light" />
      </feMerge>
    </template>
  </filter>
</template>
