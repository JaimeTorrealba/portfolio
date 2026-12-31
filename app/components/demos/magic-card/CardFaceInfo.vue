<script setup lang="ts">
import type { MagicCard } from './MagicCardTypes'

// The modern frame's collector info, printed on the black bottom border.
defineProps<{ card: MagicCard }>()
</script>

<template>
  <footer class="info">
    <div>
      <div>{{ card.collectorNumber }} {{ card.rarityLetter }}</div>
      <div>
        {{ card.setLabel }} &bull; {{ card.language }}
        <i class="ms ms-artist-brush" />
        <span class="artist">{{ card.artist }}</span>
      </div>
    </div>
    <div class="copyright">{{ card.copyright }}</div>
  </footer>
</template>

<style scoped>
.info {
  position: absolute;
  top: 130.5cqw;
  left: 6.7cqw;
  right: 6.5cqw;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  font-family: 'Montserrat', system-ui, sans-serif;
  font-weight: 500;
  font-size: 1.95cqw;
  line-height: 1.3;
  letter-spacing: 0.02em;
  color: #ececec;
}

.artist {
  font-weight: 600;
  font-variant: small-caps;
  font-size: 1.15em;
  line-height: 1;
}

.copyright {
  font-size: 1.8cqw;
}
</style>
