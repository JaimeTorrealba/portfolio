<script setup>
import { useId } from 'vue'
import { useI18n } from '#imports'

// A headed group of outbound links on a Pointer's page: the Resource's Platforms, its
// Creator's accounts, the share links or Jaime's profiles. Each link opens in a new tab.
// A link may bring its own `rel` (Jaime's profiles add `me`).
defineProps({
  heading: { type: String, required: true },
  links: { type: Array, required: true }
})

const { t } = useI18n()
const headingId = useId()
</script>

<template>
  <section v-if="links.length" class="garden-link-list" :aria-labelledby="headingId">
    <h2 :id="headingId" class="garden-link-list__heading">{{ heading }}</h2>
    <ul class="garden-link-list__links">
      <li v-for="link in links" :key="link.url">
        <a :href="link.url" target="_blank" :rel="link.rel ?? 'noopener noreferrer'">
          {{ link.label }}<span class="visually-hidden"> {{ t('common.opensInNewTab') }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.garden-link-list__heading {
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.75;
}

.garden-link-list__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
}

.garden-link-list__links a {
  text-decoration: underline;
  text-underline-offset: 0.2em;
  overflow-wrap: anywhere;
}
</style>
