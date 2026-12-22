<script setup>
import { computed, defineAsyncComponent } from "vue";
import { definePageMeta, queryCollection, useAsyncData, useRoute } from "#imports";
import { GARDEN_COLLECTIONS } from "#shared/garden";
import GardenListEntry from "@/components/garden/GardenListEntry.vue";

definePageMeta({ layout: "garden" });

// Every English Entry (Notes and Pointers), in Nuxt Content's default order: no sort,
// filters, dates or tags.
const { data: gardenEntries } = await useAsyncData("garden-entries", () =>
  queryCollection(GARDEN_COLLECTIONS.en)
    .select("path", "title", "description", "type", "kind", "url")
    .all()
);

// Dev only: `?data=worst|empty|one|huge` swaps in the /break-ui fixtures from app/dev/,
// with a toggle at the bottom of the page. Neither file reaches the production bundle.
const route = useRoute();
const devListFixtures = import.meta.dev ? await import("@/dev/gardenListFixtures.js") : null;
const DevDataToggle = import.meta.dev
  ? defineAsyncComponent(() => import("@/dev/DevDataToggle.vue"))
  : null;
const shownGardenEntries = computed(
  () => devListFixtures?.GARDEN_LIST_FIXTURES[route.query.data] ?? gardenEntries.value
);
</script>

<template>
  <h1 class="garden-list__heading">Garden</h1>
  <ul v-if="shownGardenEntries?.length" class="garden-list">
    <GardenListEntry
      v-for="gardenEntry in shownGardenEntries"
      :key="gardenEntry.path"
      :garden-entry="gardenEntry"
    />
  </ul>
  <p v-else>Nothing planted yet.</p>
  <DevDataToggle v-if="DevDataToggle" :states="devListFixtures.GARDEN_LIST_FIXTURE_STATES" />
</template>

<style scoped>
.garden-list__heading {
  font-size: clamp(2rem, 6vw, 3rem);
  margin-bottom: 2rem;
}

.garden-list {
  display: grid;
  gap: 1.75rem;
}

</style>
