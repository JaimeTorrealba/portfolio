<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useI18n } from '#imports'
import { useMainStore } from '@/stores'
import {
  animateCardIn,
  animateCardOut,
  animateMenuButtonIn,
  animateMenuButtonOut,
  getMenuExitTime
} from '@/utils/menuTransitions.js'
import { keepFocusInside } from '@/utils/focusTrap.js'
import { registerCardEdgePane } from '@/utils/cardEdge.js'
import {
  isUISoundOn,
  playHoverSoundOnMouseEnter,
  playCardOpenSound,
  playCardCloseSound
} from '@/utils/uiSounds.js'
import AboutMeCard from '@/components/cards/AboutMeCard.vue'
import ExperienceCard from '@/components/cards/ExperienceCard.vue'
import MenuButton from '@/components/common/MenuButton.vue'
import { useProfileInReadingLanguage } from '@/composables/useProfileInReadingLanguage'
import { DEMOS_PAGE_PATH } from '#shared/demos'

const store = useMainStore()
const { t } = useI18n()
const { sitesInReadingLanguage } = useProfileInReadingLanguage()
const showAboutMeCard = ref(false)
const showExperienceCard = ref(false)

const cardVisibility = {
  about: showAboutMeCard,
  experience: showExperienceCard
}

// The menu shows once the loader has cleared, and hides while any card is open or the
// page is leaving for the Garden or the Demos.
const isAnyCardOpen = computed(() =>
  Object.values(cardVisibility).some((isCardVisible) => isCardVisible.value)
)
const showMenuButtons = computed(
  () => store.loaderAlmostGone && !isAnyCardOpen.value && !store.isLeavingHome
)
const aboutBtnRef = ref(null)
const experienceBtnRef = ref(null)
const menuGroupRef = ref(null)
const menuButtonRefs = {
  about: aboutBtnRef,
  experience: experienceBtnRef
}

// The open card's root element, and which menu entry opened it: focus moves into the
// card on open, stays inside it, and goes back to that button once the menu returns.
let openCardEl = null
let lastOpenedCard = null

const openCard = (cardKey) => {
  lastOpenedCard = cardKey
  cardVisibility[cardKey].value = true
}

const closeAllCards = () => {
  Object.values(cardVisibility).forEach((isVisible) => {
    isVisible.value = false
  })
}

watch(showMenuButtons, async (visible) => {
  if (!visible || !lastOpenedCard) return
  await nextTick()
  menuButtonRefs[lastOpenedCard].value?.focus()
  lastOpenedCard = null
})

useEventListener(document, 'keydown', (event) => {
  if (event.key === 'Escape') closeAllCards()
  else if (event.key === 'Tab' && openCardEl) keepFocusInside(openCardEl, event)
})

// The menu is always mounted, unlike the cards, so the folder is there before one opens.
onMounted(registerCardEdgePane)

const onEnter = (el, done) => {
  openCardEl = el
  if (isUISoundOn()) playCardOpenSound()
  // The close button is the red button in CardFrame.vue's footer.
  el.querySelector('.card-frame__footer .cf-btn')?.focus({ preventScroll: true })
  // The buttons are still in the DOM here, playing their leave animation.
  const menuButtonCount = menuGroupRef.value?.$el.querySelectorAll('.menu-btn').length ?? 0
  animateCardIn(el, done, getMenuExitTime(menuButtonCount))
}

const onLeave = (el, done) => {
  if (openCardEl === el) openCardEl = null
  if (isUISoundOn()) playCardCloseSound()
  animateCardOut(el, done)
}
</script>

<template>
  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <AboutMeCard v-if="showAboutMeCard" @close="showAboutMeCard = false" />
  </Transition>

  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <ExperienceCard v-if="showExperienceCard" @close="showExperienceCard = false" />
  </Transition>

  <TransitionGroup
    ref="menuGroupRef"
    :css="false"
    @enter="animateMenuButtonIn"
    @leave="animateMenuButtonOut"
    tag="div"
    class="btn-group menu-btn-group"
  >
    <MenuButton
      v-if="showMenuButtons"
      key="about"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="0"
      ref="aboutBtnRef"
      @click="openCard('about')"
    >
      {{ t('menu.aboutMe') }}
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="garden"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="1"
      internal-href="/garden"
    >
      {{ t('menu.garden') }}
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="experience"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="2"
      ref="experienceBtnRef"
      @click="openCard('experience')"
    >
      {{ t('menu.experience') }}
    </MenuButton>
    <!-- Hidden for now; brings the struck-through "Work in progress" entry back.
    <MenuButton
      v-if="showMenuButtons"
      key="projects"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="3"
      work-in-progress
    >
      Projects
    </MenuButton>
    -->
    <MenuButton
      v-if="showMenuButtons"
      key="lab"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="3"
      :external-href="sitesInReadingLanguage.lab.url"
    >
      {{ sitesInReadingLanguage.lab.label }}
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="demos"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="4"
      :internal-href="DEMOS_PAGE_PATH"
    >
      {{ t('menu.demos') }}
    </MenuButton>
  </TransitionGroup>
</template>

<style scoped>
.btn-group {
  position: fixed;
  /* 5rem to the last label; the buttons' own padding-block covers the rest. */
  bottom: 4.375rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: flex;
  flex-direction: column;
}
</style>
