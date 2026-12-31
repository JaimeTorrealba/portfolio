<script setup lang="ts">
// A rect drawn through one of the face's noise filters inside its own viewBox'd svg, so
// the grain is measured in card units and scales with the card instead of staying fixed
// in screen pixels. Opacity is set by the face that uses it.
defineProps<{ viewBox: string; filterId: string }>()
</script>

<template>
  <svg class="noise" :viewBox="viewBox" preserveAspectRatio="none" aria-hidden="true">
    <rect width="100%" height="100%" :filter="`url(#${filterId})`" />
  </svg>
</template>

<style scoped>
.noise {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
