<script setup lang="ts">
import type { DemoCard } from '@/utils/demos/demoCards'

defineProps<{ cards: DemoCard[] }>()
</script>

<template>
  <ul class="demo-card-grid">
    <li v-for="card in cards" :key="card.path">
      <NuxtLink :to="card.path" class="demo-card">
        <!-- Not lazy: on a phone the grid is the first thing under the intro, and three small
             WebPs cost less than waiting for layout to decide they are in view. -->
        <img :src="card.src" :alt="card.alt" class="demo-card__image" decoding="async" />
        <span class="demo-card__title">{{ card.title }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.demo-card-grid {
  width: 100%;
  margin: 0;
  padding: 24px 16px 32px;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.demo-card {
  position: relative;
  display: block;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 12px;
  color: #ffffff;
  text-decoration: none;
}

.demo-card__image {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

/* Same look as the carousel's card titles. */
.demo-card__title {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0 10px 14px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.35) 22%, transparent 42%);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.6);
}

.demo-card:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
</style>
