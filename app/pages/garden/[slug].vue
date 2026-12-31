<script setup>
import { computed } from 'vue'
import { createError, definePageMeta, queryCollection, useAsyncData, useRoute } from '#imports'
import { isPointer, queryEveryLanguageCopy } from '#shared/garden'
import { useReadingLanguage } from '@/composables/useReadingLanguage'
import { useEnglishPageHead } from '@/composables/useEnglishPageHead'
import GardenEntryBody from '@/components/garden/GardenEntryBody.vue'
import GardenPointer from '@/components/garden/GardenPointer.vue'

definePageMeta({ layout: 'garden' })

const route = useRoute()
const entrySlug = route.params.slug
const { readingLanguage } = useReadingLanguage()

// Every Entry has a page: a Note's is its text, a Pointer's describes its Resource and
// links out to it (GardenPointer.vue). Both copies go into the page's payload, so the
// Reading language switches without a query.
const { data: entryCopies } = await useAsyncData(`garden-entry-${entrySlug}`, () =>
  queryEveryLanguageCopy((collection) =>
    queryCollection(collection).path(`/garden/${entrySlug}`).first()
  )
)

// The English copy decides whether there is a page. An unknown slug gets the same 404
// page as any unknown URL (error.vue).
if (!entryCopies.value?.en) {
  throw createError({ status: 404, statusText: 'Page not found', fatal: true })
}

// Search engines only get the English copy (docs/adr/0001). A Pointer's cover is its
// link-preview image.
const englishCopy = entryCopies.value.en
useEnglishPageHead({
  path: englishCopy.path,
  title: englishCopy.title,
  description: englishCopy.description,
  ogType: 'article',
  image: isPointer(englishCopy)
    ? { path: englishCopy.image, alt: englishCopy.imageAlt }
    : undefined
})

// An Entry with no copy in the Reading language falls back to English.
const gardenEntry = computed(
  () => entryCopies.value[readingLanguage.value] ?? entryCopies.value.en
)
</script>

<template>
  <GardenPointer v-if="isPointer(gardenEntry)" :pointer="gardenEntry" />
  <article v-else>
    <h1 class="garden-note__title">{{ gardenEntry.title }}</h1>
    <GardenEntryBody :garden-entry="gardenEntry" />
  </article>
</template>

<style scoped>
.garden-note__title {
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.15;
  margin-bottom: 2rem;
  overflow-wrap: anywhere;
  /* A long single word ("Internationalisation") on a 320px screen breaks with a hyphen
     where the language allows it, instead of at any letter. */
  hyphens: auto;
}
</style>
