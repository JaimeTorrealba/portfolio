<script setup lang="ts">
import CookieSettingsOption from './CookieSettingsOption.vue'
import ReadingLanguageToggle from './ReadingLanguageToggle.vue'
import SettingsMenu from './SettingsMenu.vue'

// The settings gear of the framed pages (Garden, Demos, error page): the Reading language
// and the cookie choice, since those pages have no scene to tune.
</script>

<template>
  <SettingsMenu :options="['readingLanguage', 'cookies']">
    <template #readingLanguage><ReadingLanguageToggle /></template>
    <template #cookies><CookieSettingsOption /></template>
  </SettingsMenu>
</template>
