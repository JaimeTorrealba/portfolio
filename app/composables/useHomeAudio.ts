import { onMounted, onUnmounted, watch } from 'vue'
import { useMainStore } from '@/stores'
import { pauseHomeAudio, startHomeAudio } from '@/utils/homeAudio'

// When the home page's walking sound and music play (utils/homeAudio.ts). Lives on the page
// (pages/index.vue), not in the sound option, which leaves the menu while motion is paused.
// Paused motion is silent: the loop is a walking sound, and with the scene frozen there is
// nothing to be walking through.
export const useHomeAudio = () => {
  const store = useMainStore()

  // The click on "Full experience" is the user gesture browsers want before playing audio.
  // A sync watcher calls play() inside that click rather than after it, which Safari needs.
  watch(
    () => store.soundPreference,
    (preference, previous) => {
      if (previous === null && preference === 'on') startHomeAudio()
    },
    { flush: 'sync' }
  )

  // Pause stops the audio; Play brings it back if the sound is on. Sync for the same reason
  // as above: Play's click is the gesture that allows play().
  watch(
    () => store.reducedMotion,
    (isMotionReduced) => {
      if (isMotionReduced) pauseHomeAudio()
      else if (store.soundPreference === 'on') startHomeAudio()
    },
    { flush: 'sync' }
  )

  const startAudioOnFirstClick = () => {
    if (store.reducedMotion || store.soundPreference !== 'on') return
    startHomeAudio()
  }

  onMounted(() => {
    // Only a reload (or a return to `/`) with "on" already saved lands here: there was no
    // click to play from, so wait for the first one. A paused visitor's Play does it instead.
    if (store.reducedMotion || store.soundPreference !== 'on') return
    document.addEventListener('pointerdown', startAudioOnFirstClick, { once: true })
  })

  // The Audio objects are not in the DOM, so they would keep playing on other pages.
  onUnmounted(() => {
    document.removeEventListener('pointerdown', startAudioOnFirstClick)
    pauseHomeAudio()
  })
}
