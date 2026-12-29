<script setup>
import { computed } from "vue";
import { createError, definePageMeta, queryCollection, useAsyncData, useRoute } from "#imports";
import { queryEveryLanguageCopy } from "#shared/garden";
import { useReadingLanguage } from "@/composables/useReadingLanguage";
import { useGardenPageHead } from "@/composables/useGardenPageHead";

definePageMeta({ layout: "garden" });

const route = useRoute();
const noteSlug = route.params.slug;
const { readingLanguage } = useReadingLanguage();

// Both copies of the Note go into the page's payload, so the Reading language switches
// without a query.
const { data: noteCopies } = await useAsyncData(`garden-note-${noteSlug}`, () =>
  queryEveryLanguageCopy((collection) =>
    queryCollection(collection).path(`/garden/${noteSlug}`).where("type", "=", "note").first()
  )
);

// Only Notes have a page, and the English copy decides whether there is one. An unknown
// slug, or a Pointer's (it links out to its Resource instead), gets the same 404 page as
// any unknown URL (error.vue).
if (!noteCopies.value?.en) {
  throw createError({ status: 404, statusText: "Page not found", fatal: true });
}

// Search engines only get the English copy (docs/adr/0001).
const { path: notePath, title: noteTitle, description: noteDescription } = noteCopies.value.en;
useGardenPageHead({ path: notePath, title: noteTitle, description: noteDescription, ogType: "article" });

// A Note with no copy in the Reading language falls back to English.
const note = computed(() => noteCopies.value[readingLanguage.value] ?? noteCopies.value.en);
</script>

<template>
  <article>
    <h1 class="garden-note__title">{{ note.title }}</h1>
    <div class="garden-note__body">
      <ContentRenderer :value="note" />
    </div>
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

/* base.css zeroes margins, list markers and link underlines for the home page. Markdown
   needs them back to read as a document. */
.garden-note__body {
  overflow-wrap: break-word;
}

.garden-note__body :deep(:is(h2, h3, h4, h5, h6)) {
  margin: 2em 0 0.5em;
  line-height: 1.25;
  font-weight: 700;
}

.garden-note__body :deep(:is(p, ul, ol, pre, blockquote, img, table, aside)) {
  margin-bottom: 1em;
}

.garden-note__body :deep(hr) {
  margin: 2em 0;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.garden-note__body :deep(:is(ul, ol)) {
  padding-left: 1.5em;
}

.garden-note__body :deep(ul > li) {
  list-style: disc;
}

.garden-note__body :deep(ol > li) {
  list-style: decimal;
}

/* Notion to-dos export as task lists: the checkbox is the marker. */
.garden-note__body :deep(li.task-list-item) {
  list-style: none;
}

.garden-note__body :deep(.task-list-item > input) {
  margin-right: 0.5em;
}

/* Notion tables are often wider than a phone. Scroll the table, not the page. */
.garden-note__body :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}

.garden-note__body :deep(:is(th, td)) {
  padding: 0.4em 0.75em;
  border: 1px solid rgba(255, 255, 255, 0.2);
  text-align: left;
  vertical-align: top;
}

.garden-note__body :deep(th) {
  font-weight: 700;
}

.garden-note__body :deep(a) {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

/* Nuxt Content links each heading to itself; those stay plain. */
.garden-note__body :deep(:is(h2, h3, h4, h5, h6) a) {
  text-decoration: none;
}

.garden-note__body :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}

.garden-note__body :deep(:not(pre) > code) {
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  background: rgba(255, 255, 255, 0.08);
}

.garden-note__body :deep(pre) {
  padding: 1em;
  overflow-x: auto;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.06);
  line-height: 1.45;
}

.garden-note__body :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
}

.garden-note__body :deep(blockquote) {
  padding-left: 1em;
  border-left: 2px solid currentColor;
  opacity: 0.85;
}
</style>
