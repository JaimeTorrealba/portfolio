<script setup>
import { computed } from 'vue'
import { getGardenEntryTitleLang, isPointer } from '#shared/garden'
import { useReadingLanguage } from '@/composables/useReadingLanguage'
import GardenPointerLabels from '@/components/garden/GardenPointerLabels.vue'

// One Entry in the Garden list, in the Reading language. Every Entry opens its own page
// (/garden/<slug>); a Pointer also carries its badge and, when its Resource is in the
// other language, a note that says so. The Pointer's page links out to the Resource.
const props = defineProps({
  gardenEntry: { type: Object, required: true }
})

const { readingLanguage } = useReadingLanguage()

const isPointerEntry = computed(() => isPointer(props.gardenEntry))
const titleLang = computed(() => getGardenEntryTitleLang(props.gardenEntry, readingLanguage.value))
</script>

<template>
  <li>
    <NuxtLink :to="gardenEntry.path" class="garden-list-entry">
      <div class="garden-list-entry__heading">
        <h2 class="garden-list-entry__title" :lang="titleLang">{{ gardenEntry.title }}</h2>
        <GardenPointerLabels v-if="isPointerEntry" :pointer="gardenEntry" />
      </div>
      <p class="garden-list-entry__description">{{ gardenEntry.description }}</p>
    </NuxtLink>
  </li>
</template>

<style scoped>
.garden-list-entry {
  display: block;
  overflow-wrap: anywhere;
  hyphens: auto;
}

.garden-list-entry__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.75rem;
}

.garden-list-entry__title {
  min-width: 0;
  font-size: 1.35rem;
  text-decoration: underline;
  text-underline-offset: 0.25em;
  text-decoration-thickness: 1px;
}

.garden-list-entry__description {
  opacity: 0.75;
}
</style>
