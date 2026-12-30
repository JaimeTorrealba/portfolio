<script setup>
import { useReadingLanguageHtmlLang } from '@/composables/useReadingLanguage'

// <html lang> follows the Reading language on every page (error.vue sets it itself).
useReadingLanguageHtmlLang()
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
