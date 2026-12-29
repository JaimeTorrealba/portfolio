<script setup>
import { computed, defineAsyncComponent } from "vue";
import { definePageMeta, queryCollection, useAsyncData, useRoute } from "#imports";
import { getEntriesInReadingLanguage, queryEveryLanguageCopy } from "#shared/garden";
import { useReadingLanguage } from "@/composables/useReadingLanguage";
import { useGardenPageHead } from "@/composables/useGardenPageHead";
import GardenListEntry from "@/components/garden/GardenListEntry.vue";

definePageMeta({ layout: "garden" });
// What /garden itself says about the Garden, for search results and link previews.
useGardenPageHead({
  path: "/garden",
  title: "Garden",
  description:
    "Jaime Torrealba's digital garden: notes on creative development and real-time 3D, plus links to talks, podcasts, a course and open source published elsewhere.",
  ogType: "website",
});

const { readingLanguage, uiStrings } = useReadingLanguage();

// Every Entry (Notes and Pointers) in both languages, in Nuxt Content's default order: no
// sort, filters, dates or tags. Both copies are in the page's payload, so the list
// switches language without a query.
const { data: gardenEntriesByLanguage } = await useAsyncData("garden-entries", () =>
  queryEveryLanguageCopy((collection) =>
    queryCollection(collection)
      .select("path", "title", "description", "type", "kind", "url", "resourceLang")
      .all()
  )
);
const gardenEntries = computed(
  () =>
    gardenEntriesByLanguage.value &&
    getEntriesInReadingLanguage(gardenEntriesByLanguage.value, readingLanguage.value)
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
  <h1 class="garden-list__heading">{{ uiStrings.gardenHeading }}</h1>
  <ul v-if="shownGardenEntries?.length" class="garden-list">
    <GardenListEntry
      v-for="gardenEntry in shownGardenEntries"
      :key="gardenEntry.path"
      :garden-entry="gardenEntry"
    />
  </ul>
  <p v-else>{{ uiStrings.gardenIsEmpty }}</p>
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
