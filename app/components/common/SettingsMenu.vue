<script setup>
import { computed, useId } from 'vue'
import { useMounted } from '@vueuse/core'
import { useI18n } from '#imports'
import { useMainStore } from '@/stores'

// The gear button at the top right of every page. It opens a radial menu (after
// una.im/radial-menu): the options fan out in a quarter circle, from the left of the gear
// down to below it. Pure CSS: the list is a popover, so the browser handles the
// open/close, Escape, clicking outside and the focus order; trig functions place each
// option and @starting-style animates them in.
//
// Each option is a named slot, in the order given by `options`, e.g.
// <SettingsMenu :options="['readingLanguage', 'sound']"> with #readingLanguage and #sound.
const props = defineProps({
  options: { type: Array, required: true }
})

const { t } = useI18n()
const store = useMainStore()
const settingsOptionsId = useId()

// The Garden and the 404 are prerendered without knowing the visitor's motion setting, so
// the class waits for the mount instead of mismatching the server's HTML.
const isMounted = useMounted()
const isMotionReduced = computed(() => isMounted.value && store.reducedMotion)
</script>

<template>
  <div class="settings-menu" :class="{ 'settings-menu--reduced-motion': isMotionReduced }">
    <button
      type="button"
      class="settings-menu__toggle"
      :popovertarget="settingsOptionsId"
      :aria-label="t('settings.open')"
    >
      <svg
        class="settings-menu__gear"
        aria-hidden="true"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
        />
        <circle cx="12" cy="12" r="3" />
      </svg>
    </button>
    <ul
      :id="settingsOptionsId"
      popover
      class="settings-menu__options"
      :style="{ '--settings-option-count': props.options.length }"
    >
      <li
        v-for="(option, optionIndex) in props.options"
        :key="option"
        class="settings-menu__option"
        :style="{ '--settings-option-index': optionIndex }"
      >
        <slot :name="option" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.settings-menu {
  --settings-inset: 1rem;
  --settings-toggle-size: 2.25rem;
  --settings-option-size: 2.75rem;
  /* From the gear's centre to each option's centre, at least; more options push it out
     (see .settings-menu__option). */
  --settings-min-radius: 3.75rem;
  /* The least space between two neighbouring options. */
  --settings-option-gap: 0.35rem;
  --settings-glass-border: 1px solid rgba(255, 255, 255, 0.15);
  --settings-glass-background: rgba(255, 255, 255, 0.08);
  --settings-glass-hover: rgba(255, 255, 255, 0.18);
}

.settings-menu__toggle {
  position: fixed;
  top: var(--settings-inset);
  right: var(--settings-inset);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--settings-toggle-size);
  height: var(--settings-toggle-size);
  border: var(--settings-glass-border);
  border-radius: 50%;
  background: var(--settings-glass-background);
  backdrop-filter: blur(8px);
  color: white;
  cursor: pointer;
  transition: background 0.2s;
}

.settings-menu__toggle:hover {
  background: var(--settings-glass-hover);
}

.settings-menu__toggle:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}

.settings-menu__gear {
  transition: rotate 0.4s ease;
}

.settings-menu:has(.settings-menu__options:popover-open) .settings-menu__gear {
  rotate: 90deg;
}

/* The popover box sits exactly over the gear and lets clicks through, so pressing the
   gear again closes the menu; only the options themselves take clicks. Its display and
   overlay stay on while the options animate out. */
.settings-menu__options {
  position: fixed;
  inset: auto;
  top: var(--settings-inset);
  right: var(--settings-inset);
  width: var(--settings-toggle-size);
  height: var(--settings-toggle-size);
  margin: 0;
  padding: 0;
  overflow: visible;
  border: 0;
  background: none;
  color: white;
  list-style: none;
  pointer-events: none;
  transition:
    display 0.35s allow-discrete,
    overlay 0.35s allow-discrete;
}

/* A quarter circle from 180deg (left of the gear) to 90deg (below it), screen y pointing
   down. One option alone sits on the left. The radius grows with the count so neighbours
   never overlap: the chord between two of them (2r·sin(step/2)) is at least one option plus
   the gap. Four options at the minimum radius would overlap by almost a third. */
.settings-menu__option {
  --settings-angle-step: calc(90deg / max(var(--settings-option-count) - 1, 1));
  --settings-radius: max(
    var(--settings-min-radius),
    calc(
      (var(--settings-option-size) + var(--settings-option-gap)) /
        (2 * sin(var(--settings-angle-step) / 2))
    )
  );
  --settings-angle: calc(180deg - var(--settings-angle-step) * var(--settings-option-index));
  --settings-open-translate: calc(cos(var(--settings-angle)) * var(--settings-radius))
    calc(sin(var(--settings-angle)) * var(--settings-radius));
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--settings-option-size);
  height: var(--settings-option-size);
  margin: calc(var(--settings-option-size) / -2) 0 0 calc(var(--settings-option-size) / -2);
  opacity: 0;
  scale: 0.4;
  translate: 0 0;
  pointer-events: none;
  transition:
    translate 0.25s ease-in,
    scale 0.25s ease-in,
    opacity 0.2s ease-in;
}

.settings-menu__options:popover-open > .settings-menu__option {
  opacity: 1;
  scale: 1;
  translate: var(--settings-open-translate);
  pointer-events: auto;
  transition-timing-function:
    cubic-bezier(0.34, 1.4, 0.64, 1), cubic-bezier(0.34, 1.4, 0.64, 1), ease-out;
  transition-duration: 0.35s, 0.35s, 0.2s;
  transition-delay: calc(var(--settings-option-index) * 60ms);
}

@starting-style {
  .settings-menu__options:popover-open > .settings-menu__option {
    opacity: 0;
    scale: 0.4;
    translate: 0 0;
  }
}

/* Reduced motion: the options stay in place and only fade; the gear doesn't turn. The
   !important outranks base.css's global reduced-motion rule, which would cut the fade. */
.settings-menu--reduced-motion .settings-menu__option,
.settings-menu--reduced-motion .settings-menu__options:popover-open > .settings-menu__option {
  scale: 1;
  translate: var(--settings-open-translate);
  transition: opacity 0.2s ease-out !important;
}

@starting-style {
  .settings-menu--reduced-motion .settings-menu__options:popover-open > .settings-menu__option {
    scale: 1;
    translate: var(--settings-open-translate);
  }
}

.settings-menu--reduced-motion .settings-menu__gear {
  transition: none;
}

/* Every option is one round glass button filling its slot. */
.settings-menu__option :deep(button) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--settings-option-size);
  height: var(--settings-option-size);
  padding: 0;
  border: var(--settings-glass-border);
  border-radius: 50%;
  background: var(--settings-glass-background);
  backdrop-filter: blur(8px);
  color: white;
  font: inherit;
  cursor: pointer;
  transition: background 0.2s;
}

.settings-menu__option :deep(button:hover) {
  background: var(--settings-glass-hover);
}

.settings-menu__option :deep(button:focus-visible) {
  outline: 2px solid white;
  outline-offset: 2px;
}
</style>
