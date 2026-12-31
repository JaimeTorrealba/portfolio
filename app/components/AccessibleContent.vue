<script setup>
import { computed } from 'vue'
import { queryCollection, useAsyncData, useI18n } from '#imports'
import { socials } from '#shared/profile'
import {
  getEntriesInReadingLanguage,
  getPointerBadgeKey,
  isPointer,
  isResourceInOtherLanguage,
  queryEveryLanguageCopy
} from '#shared/garden'
import { GARDEN_ENTRY_TEXT_FIELDS } from '#shared/gardenEntryEnglishText'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { DEMOS_PAGE_PATH, demos, getDemoPath } from '#shared/demos'
import { useReadingLanguage } from '@/composables/useReadingLanguage'
import { useProfileInReadingLanguage } from '@/composables/useProfileInReadingLanguage'

const { t } = useI18n()
const { readingLanguage } = useReadingLanguage()
const { personInReadingLanguage, sitesInReadingLanguage, experiencesInReadingLanguage } =
  useProfileInReadingLanguage()

// Both copies of every Garden Entry, so the list follows the Reading language without a
// query. Not awaited, so the page doesn't wait for it on the client; the server still
// waits for it, so it is in the prerendered HTML (in English) and the payload.
const { data: gardenEntriesByLanguage } = useAsyncData('home-garden-entries', () =>
  queryEveryLanguageCopy((collection) =>
    queryCollection(collection)
      .select(...GARDEN_ENTRY_TEXT_FIELDS)
      .all()
  )
)
const gardenEntries = computed(
  () =>
    gardenEntriesByLanguage.value &&
    getEntriesInReadingLanguage(gardenEntriesByLanguage.value, readingLanguage.value)
)

// Every Entry opens its own page in the Garden (path, not the absolute URL, so it also
// works off the production domain); a Pointer's page links out to its Resource.
const getGardenEntryHref = (gardenEntry) => gardenEntry.path

// "Note", or the Pointer's badge as the Garden list shows it (Talk, Course…).
const getGardenEntryTypeLabel = (gardenEntry) =>
  isPointer(gardenEntry)
    ? t(`garden.pointerBadges.${getPointerBadgeKey(gardenEntry)}`)
    : t('homeText.noteLabel')

const isInOtherLanguage = (gardenEntry) =>
  isResourceInOtherLanguage(gardenEntry, readingLanguage.value)

// " (in Spanish)" after the badge of a Pointer whose Resource is in the other language.
const getResourceLanguageSuffix = (gardenEntry) =>
  isInOtherLanguage(gardenEntry)
    ? t(`homeText.resourceLanguageSuffixes.${gardenEntry.resourceLang}`)
    : ''

// A Pointer keeps its Resource's own, untranslated title, so it is in the Resource
// language. Undefined when that is the Reading language, the language of the page.
const getGardenEntryTitleLang = (gardenEntry) =>
  isInOtherLanguage(gardenEntry) ? gardenEntry.resourceLang : undefined
</script>

<template>
  <!--
    Text version of the page. The scene is a canvas and the cards only exist while open,
    so without this the prerendered HTML has no content for crawlers, answer engines or
    screen readers. Same data as the cards, the Garden and the Demos, visually hidden, in
    the Reading language (crawlers get the prerendered English). Links are tabindex="-1"
    so Tab keeps going to the visible menu; screen-reader browse mode still reaches them.
  -->
  <main :class="['visually-hidden', READING_LANGUAGE_GATE_CLASS]">
    <h1>{{ personInReadingLanguage.name }} — {{ personInReadingLanguage.jobTitle }}</h1>
    <p v-for="paragraph in personInReadingLanguage.bio" :key="paragraph">{{ paragraph }}</p>

    <nav :aria-label="t('homeText.socialProfiles')">
      <ul>
        <li v-for="social in socials" :key="social.url">
          <a :href="social.url" rel="me" tabindex="-1">{{ social.label }}</a>
        </li>
      </ul>
    </nav>

    <nav :aria-label="t('homeText.otherSites')">
      <ul>
        <li v-for="item in sitesInReadingLanguage" :key="item.url">
          <a :href="item.url" tabindex="-1">{{ item.label }}</a> — {{ item.description }}
        </li>
      </ul>
    </nav>

    <section aria-labelledby="experience-heading">
      <h2 id="experience-heading">{{ t('homeText.experienceHeading') }}</h2>
      <ol>
        <li v-for="item in experiencesInReadingLanguage" :key="item.id">
          <h3>{{ t('homeText.roleAtCompany', { role: item.role, company: item.title }) }}</h3>
          <p>{{ item.period }}</p>
          <p>{{ item.description }}</p>
        </li>
      </ol>
    </section>

    <section v-if="gardenEntries?.length" aria-labelledby="garden-heading">
      <h2 id="garden-heading">{{ t('homeText.gardenHeading') }}</h2>
      <p>{{ t('homeText.gardenIntro') }}</p>
      <ul>
        <li v-for="gardenEntry in gardenEntries" :key="gardenEntry.path">
          <h3 :lang="getGardenEntryTitleLang(gardenEntry)">
            <NuxtLink :to="getGardenEntryHref(gardenEntry)" tabindex="-1">{{
              gardenEntry.title
            }}</NuxtLink>
          </h3>
          <p>
            {{ getGardenEntryTypeLabel(gardenEntry) }}{{ getResourceLanguageSuffix(gardenEntry) }}:
            {{ gardenEntry.description }}
          </p>
        </li>
      </ul>
    </section>

    <section aria-labelledby="demos-heading">
      <h2 id="demos-heading">
        <NuxtLink :to="DEMOS_PAGE_PATH" tabindex="-1">{{ t('homeText.demosHeading') }}</NuxtLink>
      </h2>
      <p>{{ t('homeText.demosIntro') }}</p>
      <ul>
        <li v-for="demo in demos" :key="demo.slug">
          <h3>
            <NuxtLink :to="getDemoPath(demo.slug)" tabindex="-1">{{
              t(`demos.list.${demo.slug}.title`)
            }}</NuxtLink>
          </h3>
          <p>{{ t(`demos.list.${demo.slug}.description`) }}</p>
        </li>
      </ul>
    </section>
  </main>
</template>
