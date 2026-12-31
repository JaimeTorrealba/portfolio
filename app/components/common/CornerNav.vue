<script setup lang="ts">
// The site's floating navigation at the top left of the framed pages (Garden, Demos): each
// link is a glass pill that mirrors the settings gear at the top right (SettingsMenu.vue),
// with the same inset, height, glass and hover. Put the links in the slot.
//
// It is position: fixed, so keep it outside anything the page transition moves with a
// transform (the rising Garden or Demos list), or it rides along during the rise.
defineProps<{ label: string }>()
</script>

<template>
  <nav class="corner-nav" :aria-label="label">
    <slot />
  </nav>
</template>

<style scoped>
.corner-nav {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 100;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  /* Leaves the top right to the gear. */
  max-width: calc(100vw - 2rem - 2.25rem - 0.75rem);
}

.corner-nav :deep(a) {
  display: inline-flex;
  align-items: center;
  height: 2.25rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 1.125rem;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  color: white;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s;
}

.corner-nav :deep(a:hover) {
  background: rgba(255, 255, 255, 0.18);
}

.corner-nav :deep(a:focus-visible) {
  outline: 2px solid white;
  outline-offset: 2px;
}
</style>
