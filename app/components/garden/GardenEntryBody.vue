<script setup>
// The Markdown body of an Entry, styled as a document: a Note's text, or the optional
// notes under a Pointer. Nuxt Content renders it; base.css's resets are undone here.
defineProps({
  gardenEntry: { type: Object, required: true }
})
</script>

<template>
  <div class="garden-entry-body">
    <ContentRenderer :value="gardenEntry" />
  </div>
</template>

<style scoped>
/* base.css zeroes margins, list markers and link underlines for the home page. Markdown
   needs them back to read as a document. */
.garden-entry-body {
  overflow-wrap: break-word;
}

.garden-entry-body :deep(:is(h2, h3, h4, h5, h6)) {
  margin: 2em 0 0.5em;
  line-height: 1.25;
  font-weight: 700;
}

.garden-entry-body :deep(:is(p, ul, ol, pre, blockquote, img, table, aside)) {
  margin-bottom: 1em;
}

.garden-entry-body :deep(hr) {
  margin: 2em 0;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.garden-entry-body :deep(:is(ul, ol)) {
  padding-left: 1.5em;
}

.garden-entry-body :deep(ul > li) {
  list-style: disc;
}

.garden-entry-body :deep(ol > li) {
  list-style: decimal;
}

/* Notion to-dos export as task lists: the checkbox is the marker. */
.garden-entry-body :deep(li.task-list-item) {
  list-style: none;
}

.garden-entry-body :deep(.task-list-item > input) {
  margin-right: 0.5em;
}

/* Notion tables are often wider than a phone. Scroll the table, not the page. */
.garden-entry-body :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}

.garden-entry-body :deep(:is(th, td)) {
  padding: 0.4em 0.75em;
  border: 1px solid rgba(255, 255, 255, 0.2);
  text-align: left;
  vertical-align: top;
}

.garden-entry-body :deep(th) {
  font-weight: 700;
}

.garden-entry-body :deep(a) {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

/* Nuxt Content links each heading to itself; those stay plain. */
.garden-entry-body :deep(:is(h2, h3, h4, h5, h6) a) {
  text-decoration: none;
}

.garden-entry-body :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}

.garden-entry-body :deep(:not(pre) > code) {
  padding: 0.1em 0.35em;
  border-radius: 0.25rem;
  background: rgba(255, 255, 255, 0.08);
}

.garden-entry-body :deep(pre) {
  padding: 1em;
  overflow-x: auto;
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.06);
  line-height: 1.45;
}

.garden-entry-body :deep(img) {
  display: block;
  max-width: 100%;
  height: auto;
}

.garden-entry-body :deep(blockquote) {
  padding-left: 1em;
  border-left: 2px solid currentColor;
  opacity: 0.85;
}
</style>
