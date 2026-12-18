<script setup>
import { ref, computed, watch, nextTick, onMounted } from "vue";
import { useEventListener } from "@vueuse/core";
import { useMainStore } from "@/stores";
import {
  animateCardIn,
  animateCardOut,
  animateMenuButtonIn,
  animateMenuButtonOut,
  getMenuExitTime,
} from "@/utils/menuTransitions.js";
import { keepFocusInside } from "@/utils/focusTrap.js";
import { registerCardEdgePane } from "@/utils/cardEdge.js";
import {
  isUISoundOn,
  playHoverSoundOnMouseEnter,
  playCardOpenSound,
  playCardCloseSound,
} from "@/utils/uiSounds.js";
import AboutMeCard from "@/components/cards/AboutMeCard.vue";
import ContentCard from "@/components/cards/ContentCard.vue";
import ExperienceCard from "@/components/cards/ExperienceCard.vue";
import MenuButton from "@/components/common/MenuButton.vue";
import { sites } from "#shared/profile";

const store = useMainStore();
const showAboutMeCard = ref(false);
const showContentCard = ref(false);
const showExperienceCard = ref(false);

const showMenuButtons = computed(
  () =>
    store.loaderAlmostGone &&
    !showAboutMeCard.value &&
    !showContentCard.value &&
    !showExperienceCard.value
);

const cardVisibility = {
  about: showAboutMeCard,
  content: showContentCard,
  experience: showExperienceCard,
};
const aboutBtnRef = ref(null);
const contentBtnRef = ref(null);
const experienceBtnRef = ref(null);
const menuGroupRef = ref(null);
const menuButtonRefs = {
  about: aboutBtnRef,
  content: contentBtnRef,
  experience: experienceBtnRef,
};

// The open card's root element, and which menu entry opened it: focus moves into the
// card on open, stays inside it, and goes back to that button once the menu returns.
let openCardEl = null;
let lastOpenedCard = null;

const openCard = (cardKey) => {
  lastOpenedCard = cardKey;
  cardVisibility[cardKey].value = true;
};

const closeAllCards = () => {
  Object.values(cardVisibility).forEach((isVisible) => {
    isVisible.value = false;
  });
};

watch(showMenuButtons, async (visible) => {
  if (!visible || !lastOpenedCard) return;
  await nextTick();
  menuButtonRefs[lastOpenedCard].value?.focus();
  lastOpenedCard = null;
});

useEventListener(document, "keydown", (event) => {
  if (event.key === "Escape") closeAllCards();
  else if (event.key === "Tab" && openCardEl) keepFocusInside(openCardEl, event);
});

// The menu is always mounted, unlike the cards, so the folder is there before one opens.
onMounted(registerCardEdgePane);

const onEnter = (el, done) => {
  openCardEl = el;
  if (isUISoundOn()) playCardOpenSound();
  // The close button is the red button in CardFrame.vue's footer.
  el.querySelector(".card-frame__footer .cf-btn")?.focus({ preventScroll: true });
  // The buttons are still in the DOM here, playing their leave animation.
  const menuButtonCount = menuGroupRef.value?.$el.querySelectorAll(".menu-btn").length ?? 0;
  animateCardIn(el, done, getMenuExitTime(menuButtonCount));
};

const onLeave = (el, done) => {
  if (openCardEl === el) openCardEl = null;
  if (isUISoundOn()) playCardCloseSound();
  animateCardOut(el, done);
};
</script>

<template>
  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <AboutMeCard v-if="showAboutMeCard" @close="showAboutMeCard = false" />
  </Transition>

  <Transition :css="false" @enter="onEnter" @leave="onLeave">
    <ContentCard v-if="showContentCard" @close="showContentCard = false" />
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
      About me
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="content"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="1"
      ref="contentBtnRef"
      @click="openCard('content')"
    >
      Content
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="experience"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="2"
      ref="experienceBtnRef"
      @click="openCard('experience')"
    >
      Experience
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
      :external-href="sites.lab.url"
    >
      {{ sites.lab.label }}
    </MenuButton>
    <MenuButton
      v-if="showMenuButtons"
      key="demos"
      @pointerenter="playHoverSoundOnMouseEnter"
      data-index="4"
      :external-href="sites.demos.url"
    >
      {{ sites.demos.label }}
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
