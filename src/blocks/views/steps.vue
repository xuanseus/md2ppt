<script setup lang="ts">
import { vShift, vTravel } from '../../engine/feedback'
import { Check } from '@lucide/vue'
import { itemsOf, splitLabel, type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import MarkdownText from '../../stage/MarkdownText.vue'
import StepControls from '../StepControls.vue'
const { block } = defineProps<{ block: BlockNode }>()
const items = itemsOf(block).map(splitLabel)
const { step, setStep } = useSteps(block)
</script>
<template>
  <section class="md-tile steps">
    <header>
      <h2>{{ block.props.title || '步骤' }}</h2>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </header>
    <ol data-stagger v-travel="step">
      <li v-for="([title, detail], i) in items" :key="i"
        :class="{ future: i > step, hidden: i > step && block.props.mode === 'hide' }">
        <button type="button" :aria-current="i === step ? 'step' : undefined" @click="setStep(i)">
          <i v-if="i===step" data-travel="current" aria-hidden="true" />
          <span class="step-index" v-shift:tick="i===step"><Check v-if="i < step" /><template v-else>{{ String(i + 1).padStart(2, '0') }}</template></span>
          <span class="step-label"><MarkdownText inline :text="title" /></span>
          <MarkdownText v-if="detail" inline :text="detail" />
        </button>
      </li>
    </ol>
    <p v-if="!items.length" class="md-fallback">添加列表项作为步骤</p>
  </section>
</template>
<style scoped>
header, button { display: flex; align-items: center; gap: .94em; flex-wrap: wrap }
header { justify-content: space-between; margin-bottom: .34em }
ol { list-style: none; display: grid; gap: .23em }
li { transition: opacity .25s, translate .25s }
li.hidden { opacity: 0; visibility: hidden; translate: 0 .5em }
li button {
  width: 100%; position: relative; padding: .62em .83em; text-align: start;
  color: var(--sub); border-radius: min(.85em, var(--control-round)); transition: background-color .24s, color .24s;
}
li button:hover { background: var(--faint) }
li button[aria-current] { color: var(--ink) }
li button i { position: absolute; inset: 0; border-radius: inherit; background: var(--wash); border: 1px solid var(--wash-edge); pointer-events: none }
.step-index {
  position: relative; border: 1px solid var(--hairline); min-width: 2.35em; height: 2.35em;
  border-radius: 50%; display: grid; place-items: center; font: 630 .81em var(--mono);
  background-color: var(--muted-panel); transition: color .2s, background-color .2s;
}
li:not(.future) .step-index { color: var(--strong); background: var(--wash); border-color: transparent }
li [aria-current] .step-index { color: var(--accent-ink); background: var(--accent); box-shadow: 0 .12em .52em var(--wash-edge) }
.step-label { color: var(--ink); font-weight: 660; position: relative; min-width: min(24%, 6em) }
li button > .md-prose { position: relative; font-size: .94em; flex: 1; min-width: 8em }
@container (width < 22em) {
  li button { display: grid; grid-template-columns: auto 1fr; gap: .15em .65em }
  .step-index { grid-row: span 2 }
  li button > .md-prose { min-width: 0 }
}
</style>
