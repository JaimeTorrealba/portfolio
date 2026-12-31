<script setup lang="ts">
import CardNoiseLayer from './CardNoiseLayer.vue'

// The old frame's coloured text box: rules and flavor text, or, on a card with no rules
// text, its mana symbol printed large as a watermark, the way basic lands were.
defineProps<{ rules: string[]; flavor?: string; watermark?: string; noiseFilterId: string }>()
</script>

<template>
  <div class="text-box">
    <CardNoiseLayer view-box="0 0 598 302" :filter-id="noiseFilterId" />
    <div v-if="rules.length" class="rules">
      <p v-for="(paragraph, index) in rules" :key="index">{{ paragraph }}</p>
      <p v-if="flavor" class="flavor">{{ flavor }}</p>
    </div>
    <i v-else-if="watermark" class="ms watermark" :class="`ms-${watermark}`" />
  </div>
</template>

<style scoped>
.text-box {
  position: absolute;
  top: 83.1cqw;
  left: 9.95cqw;
  width: 80.4cqw;
  height: 40.6cqw;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  overflow: hidden;
  border: 1.1cqw solid var(--box-border);
  background: var(--box);
  box-shadow:
    0 0 0 0.3cqw var(--rim-dark),
    inset 0.4cqw 0.4cqw 0 #f4f7c4,
    inset -0.3cqw -0.3cqw 0 #3f7a2a;
}

.text-box .noise {
  opacity: 0.7;
}

.rules {
  position: relative;
  padding: 0 3cqw;
  font-family: 'Crimson Pro', 'Times New Roman', serif;
  font-size: 4.6cqw;
  line-height: 1.12;
  color: #111;
}

.rules p {
  margin: 0;
}

.rules p + p {
  margin-top: 1.2cqw;
}

.flavor {
  font-style: italic;
}

/* The colour's mana symbol, printed large with an olive drop shadow. */
.watermark {
  position: relative;
  font-size: 30cqw;
  line-height: 1;
  color: var(--symbol);
  text-shadow: 0.7cqw 0.7cqw 0 var(--symbol-shadow);
}
</style>
