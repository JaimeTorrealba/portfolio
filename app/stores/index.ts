import { ref, computed } from 'vue'
import { defineStore, skipHydrate } from 'pinia'
import { usePreferredReducedMotion } from '@vueuse/core'
import type { TierResult } from 'detect-gpu'

export type SoundPreference = 'on' | 'off'

export const useMainStore = defineStore('main', () => {
  const finishLoading = ref(false) // to false
  const gpuTier = ref<TierResult | null>(null)

  const preferredMotion = usePreferredReducedMotion()
  // null = follow the OS preference. The #debug pane writes a boolean here to
  // force either state without touching system settings.
  const motionOverride = ref<boolean | null>(null)
  const reducedMotion = computed({
    get: () => motionOverride.value ?? preferredMotion.value === 'reduce',
    set: (value) => {
      motionOverride.value = value
    }
  })
  const followSystemMotion = () => {
    motionOverride.value = null
  }

  // 'on' | 'off' | null, from the sound choice screen (SoundPrompt.vue) and the sound
  // toggle. Session-scoped like the tier override, and skipHydrate for the same reason.
  const SOUND_PREFERENCE_KEY = 'soundPreference'
  const storedSound = import.meta.client ? sessionStorage.getItem(SOUND_PREFERENCE_KEY) : null
  const soundPreference = skipHydrate(ref(storedSound as SoundPreference | null))
  const setSoundPreference = (value: SoundPreference) => {
    soundPreference.value = value
    sessionStorage.setItem(SOUND_PREFERENCE_KEY, value)
  }
  // Reduced motion never plays the walking sound, so there is nothing to ask.
  const soundChosen = computed(() => soundPreference.value !== null || reducedMotion.value)
  // The loading screen stays up until the scene is ready and the visitor has chosen;
  // the menu only shows once it has lifted.
  const sceneRevealed = computed(() => finishLoading.value && soundChosen.value)
  // Set by LoadingScreen.vue near the end of its exit, so the menu enters as it clears
  // instead of while it is still on screen.
  const loaderAlmostGone = ref(false)

  // The home ↔ Garden transition (utils/framedPageTransition.ts), each value 0..1.
  // fogCover billows the fog billboard in front of the camera (FogCurtain.vue) in until it
  // hides the whole view; fogDarkening then turns it to #111. Both outlive the scene on
  // purpose: a scene rebuilt after the Garden starts behind the dark fog, which clears.
  // screenVeil covers the home page in #111 (pages/index.vue): the hand-off to the
  // Garden's exact #111. pageVeil fades the Garden or Demos frame out (layouts/garden.vue,
  // layouts/demos.vue).
  const fogCover = ref(0)
  const fogDarkening = ref(0)
  const screenVeil = ref(0)
  const pageVeil = ref(0)
  // Hides the menu (theMenu.vue) once the fog covers the view on the way to the Garden.
  const isLeavingHome = ref(false)

  // Called when `/` unmounts (pages/index.vue). The next visit builds a new scene, so the
  // loader plays again; soundPreference is left alone, so the choice is not asked twice.
  const resetSceneReveal = () => {
    finishLoading.value = false
    loaderAlmostGone.value = false
    screenVeil.value = 0
    isLeavingHome.value = false
  }

  // null = use whatever detect-gpu reports. The #debug pane writes a tier here to see
  // how the scene builds itself for another class of GPU. Session-scoped, so closing
  // the tab drops back to the real device.
  // The page is prerendered, so this also runs on the server, where there is no
  // sessionStorage. skipHydrate stops the server's null from overwriting the value the
  // client just read back.
  const TIER_OVERRIDE_KEY = 'debug:gpuTierOverride'
  const storedOverride = import.meta.client ? sessionStorage.getItem(TIER_OVERRIDE_KEY) : null
  const tierOverride = skipHydrate(ref(storedOverride === null ? null : Number(storedOverride)))

  let _gpuTierPromise: Promise<TierResult> | null = null
  // `gpuTier` stays the raw detected result; only the value handed to callers carries
  // the override, so the pane can still show what Auto actually resolved to.
  // detect-gpu is only needed by the client-only scene, so it is loaded on first use
  // rather than shipped with the loading screen.
  const resolveGPUTier = () => {
    if (!_gpuTierPromise) {
      _gpuTierPromise = import('detect-gpu')
        .then(({ getGPUTier }) =>
          // Self-hosted (nuxt.config.ts nitro.publicAssets) rather than detect-gpu's unpkg default.
          getGPUTier({ benchmarksURL: '/detect-gpu-benchmarks' })
        )
        .then((result) => {
          gpuTier.value = result
          return result
        })
    }
    return _gpuTierPromise.then((result) =>
      tierOverride.value === null ? result : { ...result, tier: tierOverride.value }
    )
  }

  // Tier is read once per component at setup -- Grass and Smoke await it at the top level
  // of <script setup> and size geometry from it -- so there is no honest way to restyle a
  // live scene into another tier. Persisting the choice and reloading gives a real cold
  // boot, which is the point of the control, and sidesteps re-adding every pane folder to
  // the global Pane on remount. The #debug hash survives the reload.
  const setTierOverride = (value: number | null) => {
    if (value === null) sessionStorage.removeItem(TIER_OVERRIDE_KEY)
    else sessionStorage.setItem(TIER_OVERRIDE_KEY, String(value))
    window.location.reload()
  }

  // The tier the scene is built for, as resolveGPUTier() hands it out. null until detection
  // has settled (unless the #debug override already says).
  const activeTier = computed(() => tierOverride.value ?? gpuTier.value?.tier ?? null)

  // Tier 0 is a blocklisted GPU or no GPU at all: SwiftShader, hardware acceleration off,
  // headless Chrome (Lighthouse). Every frame there costs hundreds of ms of CPU, and a
  // continuous loop at that price never lets the page go idle. Those devices get the same
  // still frame reduced motion does (on-demand rendering, see theExperience.vue).
  const staticScene = computed(() => reducedMotion.value || activeTier.value === 0)

  return {
    finishLoading,
    gpuTier,
    reducedMotion,
    followSystemMotion,
    resolveGPUTier,
    soundPreference,
    setSoundPreference,
    soundChosen,
    sceneRevealed,
    loaderAlmostGone,
    resetSceneReveal,
    fogCover,
    fogDarkening,
    screenVeil,
    pageVeil,
    isLeavingHome,
    tierOverride,
    setTierOverride,
    activeTier,
    staticScene
  }
})
