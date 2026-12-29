<script setup>
import { computed } from "vue";
import { NuxtLink } from "#components";
import { getPointerBadgeKey, isPointer, isResourceInOtherLanguage } from "#shared/garden";
import { useReadingLanguage } from "@/composables/useReadingLanguage";
import ExternalLinkIcon from "@/assets/icons/ExternalLink.vue";

// One Entry in the Garden list, in the Reading language. A Note links to its own page; a
// Pointer opens its Resource in a new tab and carries a badge with its type (or its Kind,
// for an Other), plus a note when its Resource is in the other language.
const props = defineProps({
  gardenEntry: { type: Object, required: true },
});

const { readingLanguage, uiStrings } = useReadingLanguage();

const isPointerEntry = computed(() => isPointer(props.gardenEntry));
const pointerBadgeLabel = computed(
  () => uiStrings.value.pointerBadges[getPointerBadgeKey(props.gardenEntry)]
);
const resourceLanguageNote = computed(() =>
  isResourceInOtherLanguage(props.gardenEntry, readingLanguage.value)
    ? uiStrings.value.resourceLanguageNotes[props.gardenEntry.resourceLang]
    : null
);

const entryLinkTag = computed(() => (isPointerEntry.value ? "a" : NuxtLink));
const entryLinkAttributes = computed(() =>
  isPointerEntry.value
    ? {
        href: props.gardenEntry.url,
        hreflang: props.gardenEntry.resourceLang,
        target: "_blank",
        rel: "noopener noreferrer",
      }
    : { to: props.gardenEntry.path }
);
</script>

<template>
  <li>
    <component :is="entryLinkTag" v-bind="entryLinkAttributes" class="garden-list-entry">
      <div class="garden-list-entry__heading">
        <h2 class="garden-list-entry__title">
          {{ gardenEntry.title
          }}<ExternalLinkIcon v-if="isPointerEntry" class="garden-list-entry__external-icon" />
        </h2>
        <span v-if="isPointerEntry" class="garden-list-entry__badge">{{ pointerBadgeLabel }}</span>
        <span v-if="resourceLanguageNote" class="garden-list-entry__resource-language">
          {{ resourceLanguageNote }}
        </span>
      </div>
      <p class="garden-list-entry__description">{{ gardenEntry.description }}</p>
      <span v-if="isPointerEntry" class="visually-hidden">{{ uiStrings.opensInNewTab }}</span>
    </component>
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

/* Sized to the text, like the external-link icon in the home menu (MenuButton.vue). */
.garden-list-entry__external-icon {
  width: 0.55em;
  height: 0.55em;
  margin-left: 0.3em;
  vertical-align: 0.15em;
}

.garden-list-entry__badge {
  flex-shrink: 0;
  padding: 0.15em 0.6em;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.garden-list-entry__resource-language {
  flex-shrink: 0;
  font-size: 0.85rem;
  font-style: italic;
  opacity: 0.75;
  white-space: nowrap;
}

.garden-list-entry__description {
  opacity: 0.75;
}
</style>
