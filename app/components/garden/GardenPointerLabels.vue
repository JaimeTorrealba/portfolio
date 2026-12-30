<script setup>
import { computed } from 'vue'
import { useI18n } from '#imports'
import { getPointerBadgeKey, isResourceInOtherLanguage } from '#shared/garden'
import { useReadingLanguage } from '@/composables/useReadingLanguage'

// A Pointer's badge (its type, or its Kind for an Other) and, when its Resource is in the
// other language, a note that says so. Shown in the Garden list and on the Pointer's page;
// the parent lays them out (a wrapping flex row).
const props = defineProps({
  pointer: { type: Object, required: true }
})

const { t } = useI18n()
const { readingLanguage } = useReadingLanguage()

const pointerBadgeLabel = computed(() =>
  t(`garden.pointerBadges.${getPointerBadgeKey(props.pointer)}`)
)
const resourceLanguageNote = computed(() =>
  isResourceInOtherLanguage(props.pointer, readingLanguage.value)
    ? t(`garden.resourceLanguageNotes.${props.pointer.resourceLang}`)
    : null
)
</script>

<template>
  <span class="garden-pointer-labels__badge">{{ pointerBadgeLabel }}</span>
  <span v-if="resourceLanguageNote" class="garden-pointer-labels__resource-language">
    {{ resourceLanguageNote }}
  </span>
</template>

<style scoped>
.garden-pointer-labels__badge {
  flex-shrink: 0;
  padding: 0.15em 0.6em;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.garden-pointer-labels__resource-language {
  flex-shrink: 0;
  font-size: 0.85rem;
  font-style: italic;
  opacity: 0.75;
  white-space: nowrap;
}
</style>
