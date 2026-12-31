<script setup lang="ts">
import CardNoiseLayer from './CardNoiseLayer.vue'

// The modern frame's power/toughness box, overlapping the bottom-right of the text box.
defineProps<{ power: string; toughness: string; noiseFilterId: string }>()
</script>

<template>
  <div class="pt">
    <CardNoiseLayer class="pale-noise" view-box="0 0 114 48" :filter-id="noiseFilterId" />
    <span>{{ power }}/{{ toughness }}</span>
  </div>
</template>

<style scoped>
.pt {
  position: absolute;
  top: 123.8cqw;
  left: 77.4cqw;
  width: 16.9cqw;
  height: 7.2cqw;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 0.8cqw solid var(--pt-border);
  border-radius: 2.2cqw 1.4cqw 1.4cqw 1.4cqw;
  background: linear-gradient(var(--pale-top), var(--pale-bottom));
  box-shadow:
    0 0 0 0.3cqw var(--bar-outline),
    inset 0 0 0 0.25cqw var(--bar-outline);
  font-family: 'Vollkorn', Georgia, serif;
  font-weight: 700;
  font-size: 5.2cqw;
  line-height: 1;
}

.pale-noise {
  opacity: 0.55;
}

.pt > span {
  position: relative;
}
</style>
