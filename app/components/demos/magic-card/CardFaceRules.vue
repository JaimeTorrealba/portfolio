<script setup lang="ts">
import { computed } from 'vue'
import { parseRulesParagraphs } from './MagicCardRules'

// The modern frame's rules and flavor text. Reads its size from --rules-size on the face.
const props = defineProps<{ rules: string[]; flavor?: string }>()

const paragraphs = computed(() => parseRulesParagraphs(props.rules))
</script>

<template>
  <div class="rules">
    <p v-for="(paragraph, index) in paragraphs" :key="index">
      <component :is="run.italic ? 'em' : 'span'" v-for="(run, r) in paragraph" :key="r">
        <template v-for="(part, p) in run.parts" :key="p">
          <i v-if="part.symbol" class="ms ms-cost inline-symbol" :class="`ms-${part.symbol}`" />
          <template v-else>{{ part.text }}</template>
        </template>
      </component>
    </p>
    <template v-if="flavor">
      <hr class="flavor-bar" />
      <p class="flavor">{{ flavor }}</p>
    </template>
  </div>
</template>

<style scoped>
.rules {
  position: relative;
  font-family: 'Crimson Pro', 'Times New Roman', serif;
  font-size: var(--rules-size, 4.8cqw);
  line-height: 1.12;
  color: var(--ink);
}

/* Mana symbols inside a line of rules text, sized to sit on the text like a capital. */
.inline-symbol {
  font-size: 0.62em;
  vertical-align: 0.15em;
}

.rules p {
  margin: 0;
}

.rules p + p {
  margin-top: 1.2cqw;
}

/* The thin rule printed between rules text and flavor text, fading at both ends. */
.flavor-bar {
  height: 0.18cqw;
  margin: 2cqw 0.4cqw 1.8cqw;
  border: 0;
  background: linear-gradient(90deg, transparent, #00000070 12%, #00000070 88%, transparent);
}

.flavor {
  font-style: italic;
  white-space: pre-line;
}
</style>
