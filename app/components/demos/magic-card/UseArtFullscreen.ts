import { onMounted, onUnmounted, ref, type Ref } from 'vue'

type Tilt = { x: number; y: number }

// Takes one card's art window full screen and back, and keeps the camera parallax (`tilt`,
// mutated in place) working while it is. The wrapper goes fullscreen, not the canvas: it is
// the canvas's parent that TresCanvas measures, so the renderer and camera aspect follow it
// out to the screen and back.
export const useArtFullscreen = (artFullscreen: Ref<HTMLElement | null>, tilt: Tilt) => {
  const isFullscreen = ref(false)

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else artFullscreen.value?.requestFullscreen()
  }

  // Every card hears every fullscreenchange, so each checks whether it is the one involved.
  const syncFullscreen = () => {
    const wasFullscreen = isFullscreen.value
    isFullscreen.value = !!artFullscreen.value && document.fullscreenElement === artFullscreen.value
    if (wasFullscreen !== isFullscreen.value) Object.assign(tilt, { x: 0, y: 0 })
  }

  // Card3D measures the pointer against the card, which is hidden behind the fullscreen
  // layer — so while fullscreen, the parallax is driven off the screen instead, and the
  // card's own reports are dropped.
  const followCardTilt = (offset: Tilt) => {
    if (!isFullscreen.value) Object.assign(tilt, offset)
  }

  const followScreenPointer = (event: MouseEvent) => {
    if (!isFullscreen.value) return
    Object.assign(tilt, {
      x: (event.clientX / window.innerWidth) * 2 - 1,
      y: (event.clientY / window.innerHeight) * 2 - 1
    })
  }

  // Clicks inside the fullscreen scene would otherwise bubble up and toggle the card
  // hidden beneath it.
  const keepClickInFullscreen = (event: MouseEvent) => {
    if (isFullscreen.value) event.stopPropagation()
  }

  onMounted(() => document.addEventListener('fullscreenchange', syncFullscreen))
  onUnmounted(() => document.removeEventListener('fullscreenchange', syncFullscreen))

  return { toggleFullscreen, followCardTilt, followScreenPointer, keepClickInFullscreen }
}
