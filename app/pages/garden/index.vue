<script setup>
import { computed } from 'vue'
import { definePageMeta, queryCollection, useAsyncData, useI18n } from '#imports'
import { getEntriesInReadingLanguage, queryEveryLanguageCopy } from '#shared/garden'
import { useReadingLanguage } from '@/composables/useReadingLanguage'
import { useEnglishPageHead } from '@/composables/useEnglishPageHead'
import GardenListEntry from '@/components/garden/GardenListEntry.vue'

definePageMeta({ layout: 'garden' })
// What /garden itself says about the Garden, for search results and link previews.
useEnglishPageHead({
  path: '/garden',
  title: 'Garden',
  description:
    "Jaime Torrealba's digital garden: notes on creative development and real-time 3D, plus links to talks, podcasts, a course and open source published elsewhere.",
  ogType: 'website'
})

const { t } = useI18n()
const { readingLanguage } = useReadingLanguage()

// Every Entry (Notes and Pointers) in both languages, in Nuxt Content's default order: no
// sort, filters, dates or tags. Both copies are in the page's payload, so the list
// switches language without a query.
const { data: gardenEntriesByLanguage } = await useAsyncData('garden-entries', () =>
  queryEveryLanguageCopy((collection) =>
    queryCollection(collection)
      .select('path', 'title', 'description', 'type', 'kind', 'url', 'resourceLang')
      .all()
  )
)
const gardenEntries = computed(
  () =>
    gardenEntriesByLanguage.value &&
    getEntriesInReadingLanguage(gardenEntriesByLanguage.value, readingLanguage.value)
)
</script>

<template>
  <h1 class="garden-list__heading">{{ t('garden.heading') }}</h1>
  <ul v-if="gardenEntries?.length" class="garden-list">
    <GardenListEntry
      v-for="gardenEntry in gardenEntries"
      :key="gardenEntry.path"
      :garden-entry="gardenEntry"
    />
  </ul>
  <p v-else>{{ t('garden.isEmpty') }}</p>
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
