<script setup>
import { computed } from "vue";
import { useHead } from "#imports";

// Shown for every error, most often an unknown URL. Deliberately plain: no scene and no
// loading screen, just the site's fonts and colours. English only for now (the Garden's
// Reading language comes later).
const props = defineProps({
  error: { type: Object, required: true },
});

const isPageNotFound = computed(() => props.error.status === 404);
const errorHeading = computed(() =>
  isPageNotFound.value ? "Page not found" : "Something went wrong"
);

useHead({
  title: errorHeading,
  meta: [{ name: "robots", content: "noindex" }],
});
</script>

<template>
  <main class="error-page">
    <p class="error-page__status">{{ error.status }}</p>
    <h1 class="error-page__heading">{{ errorHeading }}</h1>
    <nav aria-label="Where to go next">
      <ul class="error-page__links">
        <li><NuxtLink to="/">Home</NuxtLink></li>
        <li><NuxtLink to="/garden">Garden</NuxtLink></li>
      </ul>
    </nav>
  </main>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 1rem;
  padding: 1.5rem;
  text-align: center;
}

.error-page__status {
  opacity: 0.6;
  letter-spacing: 0.1em;
}

.error-page__heading {
  font-size: clamp(2rem, 6vw, 3.5rem);
  overflow-wrap: anywhere;
}

.error-page__links {
  display: flex;
  gap: 1.5rem;
}

.error-page__links a {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
</style>
