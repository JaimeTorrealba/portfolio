<script setup>
import { useRoute } from "#imports";

// Dev-only segmented control that switches a page's data through `?data=<state>`, so a
// reload keeps the choice. Only mounted under import.meta.dev (see pages/garden/index.vue).
defineProps({
  states: { type: Array, required: true },
});

const route = useRoute();
</script>

<template>
  <nav class="dev-data-toggle" aria-label="Dev data">
    <NuxtLink
      v-for="state in states"
      :key="state.label"
      :to="{ query: { ...route.query, data: state.query } }"
      class="dev-data-toggle__segment"
      :class="{ 'is-active': route.query.data === state.query }"
    >
      {{ state.label }}
    </NuxtLink>
  </nav>
</template>

<style scoped>
.dev-data-toggle {
  position: fixed;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: #d4d4d4;
  font: 12px/1 system-ui, sans-serif;
}

.dev-data-toggle__segment {
  padding: 6px 10px;
  border-radius: 999px;
  color: #333;
  white-space: nowrap;
}

.dev-data-toggle__segment.is-active {
  background: #fff;
  color: #000;
}
</style>
