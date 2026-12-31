// The visitor's motion setting: the Pause / Play option of the settings menu
// (MotionSettingsOption.vue). Pausing is the same as the OS reduced-motion setting: every
// animation that follows store.reducedMotion stops, and the CSS rules under
// html.motion-reduced cut the rest. With no stored choice the OS setting decides, and Play
// overrides it too. Kept in localStorage, like the Reading language. Plain code with no Nuxt
// imports: nuxt.config.ts imports the head script below.

export type MotionPreference = 'paused' | 'playing'

export const MOTION_PREFERENCE_STORAGE_KEY = 'motion-preference'

// On <html> while motion is reduced. Replaces `@media (prefers-reduced-motion: reduce)` in
// the stylesheets, so the settings option reaches CSS as well.
export const MOTION_REDUCED_CLASS = 'motion-reduced'

export const readStoredMotionPreference = (): MotionPreference | null => {
  try {
    const stored = localStorage.getItem(MOTION_PREFERENCE_STORAGE_KEY)
    return stored === 'paused' || stored === 'playing' ? stored : null
  } catch {
    return null
  }
}

// Runs in <head> before first paint, on every full page load, so a paused visitor never
// sees the prerendered page start animating. The motion-preference plugin keeps the class
// in step with the store from then on.
export const MOTION_PREFERENCE_HEAD_SCRIPT = `try{var motion=localStorage.getItem('${MOTION_PREFERENCE_STORAGE_KEY}');if(motion==='paused'||(motion!=='playing'&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.documentElement.classList.add('${MOTION_REDUCED_CLASS}')}catch(error){}`
