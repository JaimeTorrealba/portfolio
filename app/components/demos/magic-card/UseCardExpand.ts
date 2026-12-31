import { onMounted, onUnmounted, reactive, ref, type Ref } from 'vue'

// Click a card, or press Enter or Space on it, to blow it up over a dimmed page; do it
// again, click the overlay, press Escape or move the focus to anything outside the card to
// put it back. Only the way in animates — collapsing is instant. `root` is the card's
// wrapper (ShowcaseCard.vue), which also holds its overlay and fullscreen button.
export const useCardExpand = (root: Ref<HTMLElement | null>) => {
  const expanded = ref(false)

  // Where the card sits relative to the centre of the screen, captured as it expands: the
  // expanded card is pinned to the centre, and the grow animation starts from this offset
  // so it flies there from its place in the row instead of jumping.
  const expandFrom = reactive({ '--from-x': '0px', '--from-y': '0px' })

  const expand = () => {
    if (root.value) {
      const bounds = root.value.getBoundingClientRect()
      expandFrom['--from-x'] = `${bounds.x + bounds.width / 2 - window.innerWidth / 2}px`
      expandFrom['--from-y'] = `${bounds.y + bounds.height / 2 - window.innerHeight / 2}px`
    }
    expanded.value = true
  }

  const toggleExpanded = () => {
    if (expanded.value) expanded.value = false
    else expand()
  }

  // A double click fires two clicks first; only the first may toggle, so a double click
  // from rest expands the card rather than expanding and collapsing it again.
  const toggleExpandedOnClick = (event: MouseEvent) => {
    if (event.detail <= 1) toggleExpanded()
  }

  // The card is a div with role="button", so Enter and Space are wired by hand. A held key
  // repeats; only the first press counts.
  const toggleExpandedOnKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!event.repeat) toggleExpanded()
  }

  const collapseOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') expanded.value = false
  }

  // Tabbing on from an expanded card puts it back, so a keyboard user never has two cards
  // expanded at once, or the focus on a card hidden under the overlay. focusin rather than
  // focusout: leaving the browser window must not collapse it.
  const collapseOnFocusElsewhere = (event: FocusEvent) => {
    if (expanded.value && !root.value?.contains(event.target as Node | null)) expanded.value = false
  }

  onMounted(() => {
    document.addEventListener('keydown', collapseOnEscape)
    document.addEventListener('focusin', collapseOnFocusElsewhere)
  })
  onUnmounted(() => {
    document.removeEventListener('keydown', collapseOnEscape)
    document.removeEventListener('focusin', collapseOnFocusElsewhere)
  })

  return { expanded, expandFrom, toggleExpandedOnClick, toggleExpandedOnKey }
}
