import { ref, watch } from 'vue'

// Whether a card may be shown: its scene has loaded (`isSceneReady`) and so have the fonts
// its face uses. The face is already rendered, hidden, by then, so every font it needs has
// been requested, and waiting on them keeps the text from swapping in as the card appears.
// Once shown, a card stays shown.
export const useCardReveal = (isSceneReady: () => boolean) => {
  const isRevealed = ref(false)

  watch(
    isSceneReady,
    async (isReady) => {
      if (!isReady || isRevealed.value) return
      await document.fonts.ready
      isRevealed.value = true
    },
    { immediate: true }
  )

  return isRevealed
}
