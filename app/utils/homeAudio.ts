import { ref } from 'vue'

// The home page's walking sound and the music under it. Module-level rather than inside the
// sound option (SoundToggle.vue): that option leaves the settings menu while motion is
// paused, and the audio has to come back with Play (composables/useHomeAudio.ts).
//
// Each Audio is created on its first play rather than at load: the MP3s are large, and
// `new Audio()` starts downloading straight away, even for visitors who never hear it.
let walkingAudio: HTMLAudioElement | null = null
const getWalkingAudio = () => {
  if (!walkingAudio) {
    walkingAudio = new Audio('/walking-sound.mp3')
    walkingAudio.loop = true
  }
  return walkingAudio
}

// The track is long enough that it plays once and ends instead of looping.
const MUSIC_VOLUME = 0.35
let musicAudio: HTMLAudioElement | null = null
const getMusicAudio = () => {
  if (!musicAudio) {
    musicAudio = new Audio('/ambient-piano.mp3')
    musicAudio.volume = MUSIC_VOLUME
  }
  return musicAudio
}

export const isHomeAudioPlaying = ref(false)

// play() rejects when the browser blocks playback; keep the sound option showing the truth.
// The music's own rejection is ignored: the walking sound drives the option's state.
export const startHomeAudio = () => {
  isHomeAudioPlaying.value = true
  getWalkingAudio()
    .play()
    .catch(() => {
      isHomeAudioPlaying.value = false
    })
  getMusicAudio()
    .play()
    .catch(() => {})
}

export const pauseHomeAudio = () => {
  walkingAudio?.pause()
  musicAudio?.pause()
  isHomeAudioPlaying.value = false
}
