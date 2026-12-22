<script setup>
import { computed } from "vue";
import { useRoute } from "#imports";

// Shared frame for the Garden list and the Note pages: no loading screen and no scene,
// just the site's fonts and colours. Note pages link back to the Garden and home; the
// list only needs home.
const route = useRoute();
const isOnNotePage = computed(() => route.name === "garden-slug");
</script>

<template>
  <div class="garden">
    <nav class="garden__nav" aria-label="Garden">
      <NuxtLink v-if="isOnNotePage" to="/garden">
        <span aria-hidden="true">← </span>Garden
      </NuxtLink>
      <NuxtLink to="/">
        <span v-if="!isOnNotePage" aria-hidden="true">← </span>Home
      </NuxtLink>
    </nav>
    <main>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.garden {
  max-width: 70ch;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
  line-height: 1.6;
}

.garden__nav {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.garden__nav a {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
