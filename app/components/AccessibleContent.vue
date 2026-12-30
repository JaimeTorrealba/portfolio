<script setup>
import { queryCollection, useAsyncData } from '#imports'
import { person, socials, sites, experiences } from '#shared/profile'
import { GARDEN_COLLECTIONS, isPointer } from '#shared/garden'
import {
  GARDEN_ENTRY_TEXT_FIELDS,
  getGardenEntryTitleLang,
  getGardenEntryTypeLabel,
  getResourceLanguageSuffix
} from '#shared/gardenEntryEnglishText'

// The English copy of every Garden Entry, as llms.txt and the Markdown twin list them.
// Not awaited, so the page doesn't wait for it on the client; the server still waits for
// it, so it is in the prerendered HTML and the payload.
const { data: gardenEntries } = useAsyncData('home-garden-entries', () =>
  queryCollection(GARDEN_COLLECTIONS.en)
    .select(...GARDEN_ENTRY_TEXT_FIELDS)
    .all()
)

// A Note opens in the Garden through the router (path, not the absolute URL, so it also
// works off the production domain); a Pointer opens its Resource.
const getGardenEntryHref = (gardenEntry) =>
  isPointer(gardenEntry) ? gardenEntry.url : gardenEntry.path
</script>

<template>
  <!--
    Text version of the page. The scene is a canvas and the cards only exist while open,
    so without this the prerendered HTML has no content for crawlers, answer engines or
    screen readers. Same data as the cards and the Garden, visually hidden. Links are
    tabindex="-1" so Tab keeps going to the visible menu; screen-reader browse mode still
    reaches them.
  -->
  <main class="visually-hidden">
    <h1>{{ person.name }} — {{ person.jobTitle }}</h1>
    <p v-for="paragraph in person.bio" :key="paragraph">{{ paragraph }}</p>

    <nav aria-label="Social profiles">
      <ul>
        <li v-for="social in socials" :key="social.url">
          <a :href="social.url" rel="me" tabindex="-1">{{ social.label }}</a>
        </li>
      </ul>
    </nav>

    <nav aria-label="Other sites">
      <ul>
        <li v-for="item in sites" :key="item.url">
          <a :href="item.url" tabindex="-1">{{ item.label }}</a> — {{ item.description }}
        </li>
      </ul>
    </nav>

    <section aria-labelledby="experience-heading">
      <h2 id="experience-heading">Experience</h2>
      <ol>
        <li v-for="item in experiences" :key="item.id">
          <h3>{{ item.role }} at {{ item.title }}</h3>
          <p>{{ item.period }}</p>
          <p>{{ item.description }}</p>
        </li>
      </ol>
    </section>

    <section v-if="gardenEntries?.length" aria-labelledby="garden-heading">
      <h2 id="garden-heading">Garden</h2>
      <p>Notes, and links to talks, podcasts, courses and open source published elsewhere.</p>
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
  </main>
</template>
