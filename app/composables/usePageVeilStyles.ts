import { computed } from 'vue'
import { useMainStore } from '@/stores'

const PAGE_VEIL_DROP_PX = 12

// The styles the Garden and Demos frames render the home ↔ page transition with
// (utils/homeGardenTransition.js): no style at rest, so a direct visit renders untouched.
// - risingVeilStyle: the frame rises out of the #111 background on arrival from home and
//   sinks back into it on the way there; with reduced motion it only fades.
// - fadingVeilStyle: opacity only, for anything holding fixed elements (the settings gear,
//   a full-window demo). A transform makes its element the box fixed descendants are
//   placed in, so they would move with it and then jump back.
export const usePageVeilStyles = () => {
  const store = useMainStore()
  const risingVeilStyle = computed(() => {
    if (store.pageVeil === 0) return undefined
    const pageVeilDropPx = store.reducedMotion ? 0 : store.pageVeil * PAGE_VEIL_DROP_PX
    return { opacity: 1 - store.pageVeil, transform: `translateY(${pageVeilDropPx}px)` }
  })
  const fadingVeilStyle = computed(() =>
    store.pageVeil === 0 ? undefined : { opacity: 1 - store.pageVeil }
  )
  return { risingVeilStyle, fadingVeilStyle }
}
