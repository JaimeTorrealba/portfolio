<script setup lang="ts">
import { useI18n } from '#imports'

// The Moss page's About panel content, in the Reading language
// (i18n/messages/demos/<lang>/moss.ts). Lists come through tm() and are read with rt().
const { t, tm, rt } = useI18n()

interface HowItWorksStep {
  label: string
  text: string
}
const howItWorksSteps = () => tm('demos.moss.howItWorks') as unknown as HowItWorksStep[]
const references = () => tm('demos.moss.references') as unknown as string[]
</script>

<template>
  <h3>{{ t('demos.sections.about') }}</h3>
  <p>{{ t('demos.moss.about.light') }}</p>
  <p>{{ t('demos.moss.about.body') }}</p>
  <i18n-t keypath="demos.moss.about.model" tag="p" scope="global">
    <template #glb><code>.glb</code></template>
    <template #gltf><code>.gltf</code></template>
  </i18n-t>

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
</template>
