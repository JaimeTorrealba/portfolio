import { ref, type ComputedRef } from 'vue'
import { useI18n } from '#imports'
import { isAutoplayHeld } from './CarouselMotion'
import type { CarouselRuntime, CircularCarouselItem } from './CarouselTypes'

// The carousel's screen-reader text, in the Reading language (messages under
// `demos.carousel`), and the live announcement of the front card. The announcement only
// changes when the visitor moved the carousel (autoplay held or off): announcing every card
// the drift carries past would talk over everything else.
export const useCarouselLabels = (runtime: CarouselRuntime, count: ComputedRef<number>) => {
  const { t } = useI18n()
  const announcement = ref('')

  const getItemTitle = (item: CircularCarouselItem, index: number) =>
    item.title || item.alt || t('demos.carousel.untitledSlide', { position: index + 1 })

  const getSlideLabel = (item: CircularCarouselItem, index: number) =>
    t('demos.carousel.slideLabel', { title: getItemTitle(item, index), position: index + 1, count: count.value })

  const announceFrontItem = (item: CircularCarouselItem | undefined, index: number) => {
    const settings = runtime.settings.value
    const isMovedByVisitor = settings.autoplay === 'off' || isAutoplayHeld(runtime.state, settings, performance.now())
    if (item && isMovedByVisitor) announcement.value = getSlideLabel(item, index)
  }

  return { t, getSlideLabel, announcement, announceFrontItem }
}
