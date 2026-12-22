import { inject, onUnmounted, provide } from 'vue'

// When `/` unmounts, TresJS disposes the WebGPU renderer before the components inside the
// canvas unmount, so their own onUnmounted cleanups run against a disposed renderer and
// three throws (see theExperience.vue). theExperience.vue provides this hook and runs the
// registered cleanups in its onBeforeUnmount, while the renderer is still alive.
const BEFORE_RENDERER_DISPOSE = Symbol('beforeRendererDispose')

// Returns the function that runs (and clears) every registered cleanup.
export const provideBeforeRendererDispose = () => {
  const rendererCleanups = []
  provide(BEFORE_RENDERER_DISPOSE, (cleanup) => rendererCleanups.push(cleanup))
  return () => rendererCleanups.splice(0).forEach((cleanup) => cleanup())
}

// For components inside the canvas whose cleanup touches renderer resources. Falls back
// to onUnmounted when rendered outside theExperience.vue.
export const onBeforeRendererDispose = (cleanup) => {
  const registerCleanup = inject(BEFORE_RENDERER_DISPOSE, null)
  if (registerCleanup) registerCleanup(cleanup)
  else onUnmounted(cleanup)
}
