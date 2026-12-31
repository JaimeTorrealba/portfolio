<script setup>
import { reactive, ref, watchEffect, nextTick, onBeforeUnmount } from 'vue'
import gsap from 'gsap'
import { useMainStore } from '@/stores'
import { prefersReducedMotion } from '@/utils/motion'
import { playHoverSoundOnMouseEnter } from '@/utils/uiSounds'
import Tooltip from '@/components/common/Tooltip.vue'
import Twitter from '@/assets/icons/RRSS/Twitter.vue'
import Github from '@/assets/icons/RRSS/Github.vue'
import Linkedin from '@/assets/icons/RRSS/Linkedin.vue'
import Codepen from '@/assets/icons/RRSS/Codepen.vue'
import BlueSky from '@/assets/icons/RRSS/Bluesky.vue'
import { useI18n } from '#imports'
import { person, socials } from '#shared/profile'

const store = useMainStore()
const { t } = useI18n()

// "Jaime Torrealba on Bluesky", in the Reading language.
const getSocialProfileLabel = (social) =>
  t('cards.socialProfileLabel', { name: person.name, network: social.label })
const rrssRef = ref(null)

// Scoped to this component (the selector used to match the whole document) and killed
// when the card closes, so a half-played intro does not outlive it.
let iconsContext = null
const playAnimation = async () => {
  await nextTick()
  if (prefersReducedMotion() || !rrssRef.value) return
  iconsContext?.kill()
  iconsContext = gsap.context(() => {
    gsap.from('.icon-container', {
      duration: 1,
      delay: 0.75,
      y: 15,
      opacity: 0,
      stagger: 0.15,
      ease: 'elastic.out'
    })
  }, rrssRef.value)
}
onBeforeUnmount(() => iconsContext?.kill())

watchEffect(() => {
  if (store.sceneRevealed) {
    playAnimation()
  }
})

// One entry per network, in display order; the tooltip text is the network's own spelling.
const SOCIAL_LINKS = [
  { key: 'bluesky', tooltip: 'Bluesky', icon: BlueSky },
  { key: 'twitter', tooltip: 'Twitter', icon: Twitter },
  { key: 'github', tooltip: 'Github', icon: Github },
  { key: 'linkedin', tooltip: 'LinkedIn', icon: Linkedin },
  { key: 'codepen', tooltip: 'CodePen', icon: Codepen }
]

// Each tooltip on its own, so a focused link keeps its tooltip while another is hovered.
const isTooltipShown = reactive({})
const setTooltipShown = (key, isShown) => {
  isTooltipShown[key] = isShown
}
</script>
<template>
  <section ref="rrssRef" class="icon-containers">
    <div class="rrss-container">
      <Tooltip
        v-for="link in SOCIAL_LINKS"
        :key="link.key"
        :text="link.tooltip"
        :show="Boolean(isTooltipShown[link.key])"
        anchor="bottom center"
      >
        <a
          :href="socials[link.key].url"
          target="_blank"
          rel="me noopener noreferrer"
          :aria-label="getSocialProfileLabel(socials[link.key])"
          @pointerenter="playHoverSoundOnMouseEnter"
          @mouseenter="setTooltipShown(link.key, true)"
          @mouseleave="setTooltipShown(link.key, false)"
          @focus="setTooltipShown(link.key, true)"
          @blur="setTooltipShown(link.key, false)"
        >
          <div class="icon-container">
            <component :is="link.icon" />
          </div>
        </a>
      </Tooltip>
    </div>
  </section>
</template>
<style scoped>
.icon-containers {
  gap: 1rem;
  max-width: 600px;
  margin: 0 auto;
  overflow: hidden;
}

.rrss-container {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  padding: 1rem 0.5rem;
}
</style>
