<script setup>
import { computed } from 'vue'
import { useI18n } from '#imports'
import { READING_LANGUAGE_GATE_CLASS } from '#shared/readingLanguage'
import { useMainStore } from '@/stores'
import { animateMenuButtonIn, animateMenuButtonOut } from '@/utils/menuTransitions.js'
import MenuButton from '@/components/common/MenuButton.vue'

// The first thing a visitor sees, on top of the loading screen: whether to come in with
// sound. Skipped when the session already has an answer (see the store). Behind the
// reading-language gate: it shows before a returning Spanish reader's choice is applied.
const SOUND_CHOICES = [
  { preference: 'on', labelKey: 'sound.fullExperience' },
  { preference: 'off', labelKey: 'sound.muted' }
]

const { t } = useI18n()
const store = useMainStore()
const visibleChoices = computed(() => (store.soundChosen ? [] : SOUND_CHOICES))
</script>

<template>
  <TransitionGroup
    appear
    :css="false"
    @enter="animateMenuButtonIn"
    @leave="animateMenuButtonOut"
    tag="div"
    :class="['sound-prompt', 'menu-btn-group', READING_LANGUAGE_GATE_CLASS]"
    role="group"
    :aria-label="t('sound.promptLabel')"
  >
    <MenuButton
      v-for="(choice, index) in visibleChoices"
      :key="choice.preference"
      :data-index="index"
      @click="store.setSoundPreference(choice.preference)"
    >
      {{ t(choice.labelKey) }}
    </MenuButton>
  </TransitionGroup>
</template>

<style scoped>
.sound-prompt {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 20;
  display: flex;
  flex-direction: column;
}
</style>
