<script setup>
import { useI18n } from '#imports'
import { useMainStore } from '@/stores'
import { isHomeAudioPlaying, pauseHomeAudio, startHomeAudio } from '@/utils/homeAudio'

const store = useMainStore()
const { t } = useI18n()

// The sound option of the settings menu on the home page (SettingsMenu.vue styles the
// button). Only the button: the audio and when it plays live in utils/homeAudio.ts and
// composables/useHomeAudio.ts, since this option leaves the menu while motion is paused.
const toggle = () => {
  if (isHomeAudioPlaying.value) {
    pauseHomeAudio()
    store.setSoundPreference('off')
  } else {
    startHomeAudio()
    store.setSoundPreference('on')
  }
}
</script>

<template>
  <button
    v-if="!store.reducedMotion"
    @pointerdown.stop
    @click="toggle"
    class="sound-toggle"
    :aria-label="t(isHomeAudioPlaying ? 'sound.mute' : 'sound.unmute')"
  >
    <svg
      aria-hidden="true"
      focusable="false"
      v-if="isHomeAudioPlaying"
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
    <svg
      aria-hidden="true"
      focusable="false"
      v-else
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  </button>
</template>
