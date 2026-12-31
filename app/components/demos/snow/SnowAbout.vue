<script setup lang="ts">
import { useI18n } from '#imports'

// The Snow page's About panel content, in the Reading language
// (i18n/messages/demos/<lang>/snow.ts). Lists come through tm() and are read with rt().
const { t, tm, rt } = useI18n()

interface HowItWorksStep {
  label: string
  text: string
}
const howItWorksSteps = () => tm('demos.snow.howItWorks') as unknown as HowItWorksStep[]
const references = () => tm('demos.snow.references') as unknown as string[]
</script>

<template>
  <h3>{{ t('demos.sections.about') }}</h3>
  <p>{{ t('demos.snow.about.body') }}</p>
  <i18n-t keypath="demos.snow.about.model" tag="p" scope="global">
    <template #glb><code>.glb</code></template>
    <template #gltf><code>.gltf</code></template>
  </i18n-t>
  <p>{{ t('demos.snow.about.gpu') }}</p>

  <h3>{{ t('demos.sections.howItWorks') }}</h3>
  <ul>
    <li v-for="step in howItWorksSteps()" :key="rt(step.label)">
      <strong>{{ rt(step.label) }}</strong> {{ rt(step.text) }}
    </li>
  </ul>

  <h3>{{ t('demos.sections.references') }}</h3>
  <ul>
    <li v-for="reference in references()" :key="rt(reference)">{{ rt(reference) }}</li>
  </ul>

  <h3>{{ t('demos.sections.credits') }}</h3>
  <ul>
    <i18n-t keypath="demos.snow.credits.hdri" tag="li" scope="global">
      <template #file><code>public/demos/assets/snow/snowy_hillside_1k.hdr</code></template>
    </i18n-t>
  </ul>
</template>
