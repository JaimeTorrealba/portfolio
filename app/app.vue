<script setup>
import { useReadingLanguageHtmlLang } from '@/composables/useReadingLanguage'
import CookieBanner from '@/components/common/CookieBanner.vue'

// <html lang> follows the Reading language on every page (error.vue sets it itself).
useReadingLanguageHtmlLang()
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly><CookieBanner /></ClientOnly>
</template>
