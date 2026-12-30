<script setup>
import { computed } from 'vue'
import { useI18n } from '#imports'
import { getPointerBadgeKey, isResourceInOtherLanguage } from '#shared/garden'
import { site, socials } from '#shared/profile'
import { useReadingLanguage } from '@/composables/useReadingLanguage'
import { buildShareLinksForPage } from '@/utils/shareLinks.js'
import ExternalLinkIcon from '@/assets/icons/ExternalLink.vue'
import GardenEntryBody from '@/components/garden/GardenEntryBody.vue'
import GardenLinkList from '@/components/garden/GardenLinkList.vue'
import GardenPointerLabels from '@/components/garden/GardenPointerLabels.vue'

// A Pointer's own page, in the Reading language: cover image, badge, title, description
// and the link out to its Resource, then the optional Markdown body, and the link groups:
// the Resource's Platforms, its Creator's accounts, share links and Jaime's profiles.
// Field shapes: docs/garden-authoring.md.
const props = defineProps({
  pointer: { type: Object, required: true }
})

const { t } = useI18n()
const { readingLanguage } = useReadingLanguage()

// The title is the Resource's own, untranslated, so it is in the Resource language.
const pointerTitleLang = computed(() =>
  isResourceInOtherLanguage(props.pointer, readingLanguage.value)
    ? props.pointer.resourceLang
    : undefined
)
const openResourceLabel = computed(() =>
  t(`garden.pointerPage.openResource.${getPointerBadgeKey(props.pointer)}`)
)
const hasPointerBody = computed(() => Boolean(props.pointer.body?.value?.length))

const platformLinks = computed(() => props.pointer.platforms ?? [])
const creatorHeading = computed(() =>
  props.pointer.creator
    ? t('garden.pointerPage.creatorHeading', { name: props.pointer.creator.name })
    : ''
)
const shareLinks = computed(() =>
  buildShareLinksForPage({ pageUrl: `${site.url}${props.pointer.path}`, title: props.pointer.title })
)
const profileLinks = Object.values(socials).map((social) => ({
  ...social,
  rel: 'me noopener noreferrer'
}))
</script>

<template>
  <article class="garden-pointer">
    <img
      class="garden-pointer__image"
      :src="pointer.image"
      :alt="pointer.imageAlt"
      fetchpriority="high"
    />
    <div class="garden-pointer__labels">
      <GardenPointerLabels :pointer="pointer" />
    </div>
    <h1 class="garden-pointer__title" :lang="pointerTitleLang">{{ pointer.title }}</h1>
    <p class="garden-pointer__description">{{ pointer.description }}</p>
    <a
      class="garden-pointer__resource-link"
      :href="pointer.url"
      :hreflang="pointer.resourceLang"
      target="_blank"
      rel="noopener noreferrer"
    >
      {{ openResourceLabel }}<ExternalLinkIcon class="garden-pointer__external-icon" />
      <span class="visually-hidden"> {{ t('common.opensInNewTab') }}</span>
    </a>
    <GardenEntryBody v-if="hasPointerBody" class="garden-pointer__body" :garden-entry="pointer" />
    <div class="garden-pointer__link-groups">
      <GardenLinkList :heading="t('garden.pointerPage.platformsHeading')" :links="platformLinks" />
      <GardenLinkList
        v-if="pointer.creator"
        :heading="creatorHeading"
        :links="pointer.creator.links"
      />
      <GardenLinkList :heading="t('garden.pointerPage.shareHeading')" :links="shareLinks" />
      <GardenLinkList :heading="t('garden.pointerPage.profilesHeading')" :links="profileLinks" />
    </div>
  </article>
</template>

<style scoped>
.garden-pointer {
  overflow-wrap: anywhere;
}

/* Every cover is shown at 16:9 and cropped to fill, so pages line up whatever the
   source size (docs/garden-authoring.md). */
.garden-pointer__image {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  margin-bottom: 1.5rem;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.06);
}

.garden-pointer__labels {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.75rem;
  margin-bottom: 0.75rem;
}

.garden-pointer__title {
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.15;
  margin-bottom: 1rem;
  hyphens: auto;
}

.garden-pointer__description {
  margin-bottom: 1.5rem;
  font-size: 1.15rem;
  opacity: 0.85;
}

.garden-pointer__resource-link {
  display: inline-block;
  padding: 0.6em 1.1em;
  border: 1px solid currentColor;
  border-radius: 999px;
}

/* Sized to the text, like the external-link icon in the home menu (MenuButton.vue). */
.garden-pointer__external-icon {
  width: 0.55em;
  height: 0.55em;
  margin-left: 0.4em;
  vertical-align: 0.15em;
}

.garden-pointer__body {
  margin-top: 2rem;
}

.garden-pointer__link-groups {
  display: grid;
  gap: 1.5rem;
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}
</style>
