<script setup lang="ts">
import { useI18n } from '#imports'

// The Magic Card page's About panel content, in the Reading language
// (i18n/messages/demos/<lang>/magicCard.ts). The reference captions are card names, so
// they stay as printed.
const { t, tm, rt } = useI18n()

const aboutParagraphs = () => tm('demos.magicCard.about') as unknown as string[]

const REFERENCE_CARDS = [
  { key: 'forest', src: '/demos/assets/magic-card/forest%20land.webp', caption: 'Forest' },
  { key: 'wallOfMist', src: '/demos/assets/magic-card/Wall%20of%20mist.webp', caption: 'Wall of Mist' },
  { key: 'dragonAvaro', src: '/demos/assets/magic-card/dragon%20avaro%20card.jpg', caption: 'Dragón avaro' }
]
</script>

<template>
  <h3>{{ t('demos.sections.about') }}</h3>
  <p v-for="paragraph in aboutParagraphs()" :key="rt(paragraph)">{{ rt(paragraph) }}</p>

  <h3>{{ t('demos.sections.credits') }}</h3>
  <ul>
    <li>{{ t('demos.magicCard.credits.forestArt') }}</li>
    <li>{{ t('demos.magicCard.credits.wallOfMistArt') }}</li>
    <li>{{ t('demos.magicCard.credits.dragonAvaroArt') }}</li>
    <li>{{ t('demos.magicCard.credits.cardText') }}</li>
    <i18n-t keypath="demos.magicCard.credits.forestScene" tag="li" scope="global">
      <template #treeModels>
        <a href="https://skfb.ly/oOVIJ" target="_blank" rel="noopener">{{
          t('demos.magicCard.credits.treeModelsLink')
        }}</a>
      </template>
    </i18n-t>
    <i18n-t keypath="demos.magicCard.credits.dragonScene" tag="li" scope="global">
      <template #dragon>
        <a
          href="https://sketchfab.com/3d-models/red-dragon-d53fe00255334386a0fd1f4ac2858cab"
          target="_blank"
          rel="noopener"
          >{{ t('demos.magicCard.credits.dragonLink') }}</a
        >
      </template>
      <template #goldPile>
        <a
          href="https://sketchfab.com/3d-models/gold-pile-and-loot-props-7d537aa21d8046f6848e2d6125c0cdcc"
          target="_blank"
          rel="noopener"
          >{{ t('demos.magicCard.credits.goldPileLink') }}</a
        >
      </template>
      <template #cliff>
        <a href="https://superspl.at/scene/21eb6a8a" target="_blank" rel="noopener">{{
          t('demos.magicCard.credits.cliffLink')
        }}</a>
      </template>
    </i18n-t>
    <i18n-t keypath="demos.magicCard.credits.parchment" tag="li" scope="global">
      <template #pen>
        <a href="https://codepen.io/stevenmonson/pen/VwzpQPd" target="_blank" rel="noopener">{{
          t('demos.magicCard.credits.penLink')
        }}</a>
      </template>
    </i18n-t>
  </ul>

  <h3>{{ t('demos.sections.references') }}</h3>
  <div class="references">
    <figure v-for="referenceCard in REFERENCE_CARDS" :key="referenceCard.key">
      <img
        :src="referenceCard.src"
        :alt="t(`demos.magicCard.referenceAlts.${referenceCard.key}`)"
        loading="lazy"
      />
      <figcaption>{{ referenceCard.caption }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
/* The reference cards side by side, sized to share the panel's width. */
.references {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.references figure {
  margin: 0;
}

.references img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 4.7% / 3.4%;
}

.references figcaption {
  margin-top: 4px;
  font-size: 0.8rem;
  text-align: center;
}
</style>
