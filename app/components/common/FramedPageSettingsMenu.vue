<script setup lang="ts">
import { computed } from 'vue'
import CookieSettingsOption from './CookieSettingsOption.vue'
import MotionSettingsOption from './MotionSettingsOption.vue'
import ReadingLanguageToggle from './ReadingLanguageToggle.vue'
import SettingsMenu from './SettingsMenu.vue'

// The settings gear of the framed pages (Garden, Demos, error page): the Reading language
// and the cookie choice, since those pages have no scene to tune. Only pages with
// background animation pass `hasMotionOption` for the Pause / Play option (the Demos:
// GridScan and the carousel); the Garden and the error page have nothing to pause.
const props = defineProps<{ hasMotionOption?: boolean }>()

const settingsOptions = computed(() =>
  props.hasMotionOption ? ['readingLanguage', 'motion', 'cookies'] : ['readingLanguage', 'cookies']
)
</script>

<template>
  <SettingsMenu :options="settingsOptions">
    <template #readingLanguage><ReadingLanguageToggle /></template>
    <template #motion><MotionSettingsOption /></template>
    <template #cookies><CookieSettingsOption /></template>
  </SettingsMenu>
</template>
