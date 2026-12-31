import { computed, shallowRef, watch, type Ref } from 'vue'
import { SWAP_LENGTH, SWAP_SPREAD, wrapDegrees } from './carousel-math'
import type { CarouselRuntime, CircularCarouselItem, LeavingItems, ResolvedCarouselProps } from './carousel-types'

const PRELOAD_LIMIT = 16
const PRELOAD_TIMEOUT = 2400

const preloadImage = (src: string) =>
  new Promise<void>((resolve) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => (image.decode ? image.decode().then(resolve, resolve) : resolve())
    image.onerror = () => resolve()
    image.src = src
  })

const preloadItemImages = (items: CircularCarouselItem[]) => {
  const sources = items.slice(0, PRELOAD_LIMIT).map((item) => item.src)
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, PRELOAD_TIMEOUT))
  return Promise.race([Promise.all(sources.map(preloadImage)), timeout])
}

export const useShownItems = (props: ResolvedCarouselProps) => {
  const incomingItems = computed(() => props.items)
  const shownItems = shallowRef<CircularCarouselItem[]>(incomingItems.value)
  const leavingItems = shallowRef<LeavingItems | null>(null)
  return { incomingItems, shownItems, leavingItems }
}

const buildLeavingItems = (
  runtime: CarouselRuntime,
  previous: CircularCarouselItem[],
  current: LeavingItems | null
): LeavingItems => {
  const { step } = runtime.settings.value
  return {
    id: (current?.id || 0) + 1,
    items: previous,
    delays: previous.map(
      (_, index) => (Math.abs(wrapDegrees(index * step + runtime.state.angle)) / 180) * SWAP_SPREAD
    )
  }
}

// Preloads images before showing them. When the item count stays the same, the new images
// cross-fade over the old ones; otherwise the carousel restarts with its intro.
export const watchItemSources = (
  runtime: CarouselRuntime,
  items: ReturnType<typeof useShownItems>,
  ready: Ref<boolean>
) => {
  const { incomingItems, shownItems, leavingItems } = items
  const sourcesKey = computed(() => incomingItems.value.map((item) => item.src).join('|'))

  watch(
    sourcesKey,
    (_value, _old, onCleanup) => {
      let cancelled = false
      const next = incomingItems.value
      const smooth = ready.value && next.length === shownItems.value.length
      if (!smooth) {
        ready.value = false
        leavingItems.value = null
        shownItems.value = next
      }
      preloadItemImages(next).then(() => {
        if (cancelled) return
        if (smooth) {
          const previous = shownItems.value
          if (!runtime.settings.value.reduced && previous !== next) {
            leavingItems.value = buildLeavingItems(runtime, previous, leavingItems.value)
          }
          shownItems.value = next
          runtime.wake()
          return
        }
        runtime.state.introDone = false
        runtime.state.intro = null
        ready.value = true
        runtime.wake()
      })
      onCleanup(() => {
        cancelled = true
      })
    },
    { immediate: true }
  )

  // Same images, new text (a title in the other Reading language): swap the items in place,
  // with no cross-fade. The watch above only follows the image sources.
  watch(incomingItems, (next) => {
    const isSameSources = next.map((item) => item.src).join('|') === shownItems.value.map((item) => item.src).join('|')
    if (isSameSources && next !== shownItems.value) shownItems.value = next
  })

  watch(leavingItems, (value, _old, onCleanup) => {
    if (!value) return
    const timer = setTimeout(() => {
      leavingItems.value = null
    }, SWAP_LENGTH + SWAP_SPREAD + 80)
    onCleanup(() => clearTimeout(timer))
  })
}
