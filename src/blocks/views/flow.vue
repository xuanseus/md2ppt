<script setup lang="ts">
import { itemsOf, splitLabel, type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import StepControls from '../StepControls.vue'
const { block } = defineProps<{ block: BlockNode }>()
const items = itemsOf(block).map(splitLabel)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="flow">
    <header>
      <h2>{{ block.props.title || '流程' }}</h2>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </header>
    <div class="flow-lane" :class="{ vertical: block.props.direction === 'vertical' || items.length > 5 }" data-stagger>
      <button v-for="([label], i) in items" :key="i" class="md-tile" type="button"
        :aria-current="step === i ? 'step' : undefined" :class="{ done: step >= i }" @click="setStep(i)">
        <span>{{ String(i + 1).padStart(2,'0') }}</span>
        <strong>{{ label }}</strong>
        <svg v-if="i" class="flow-line" viewBox="0 0 48 16" fill="none" aria-hidden="true">
          <path d="M0 8h44m-7-6 7 6-7 6" pathLength="1" />
          <path class="lit" d="M0 8h44m-7-6 7 6-7 6" pathLength="1" />
        </svg>
      </button>
    </div>
    <div class="explanation" aria-live="polite">
      <p v-if="items.length" :key="step">{{ items[step][1] || items[step][0] }}</p>
      <p v-else class="md-fallback">用列表描述节点及说明</p>
    </div>
  </section>
</template>
<style scoped>
header { display: flex; justify-content: space-between; gap: 1em; align-items: center; flex-wrap: wrap }
h2 { font-size: 1.55em }
.flow { display: flex; flex-direction: column; gap: 2.2em }
.flow-lane { display: flex; gap: 2.4em; align-items: stretch }
.flow-lane button { flex: 1; align-items: center; padding: 1.35em .3em; gap: .7em; transition: background-color .25s, border-color .25s }
.flow-lane button:hover, button.done { border-color: var(--accent) }
.flow-lane button[aria-current] { background: var(--accent); color: var(--accent-ink) }
.flow-lane button span { font: .86em var(--mono); letter-spacing: .05em; opacity: .8 }
.flow-line { width: 2.4em; position: absolute; right: 100%; top: 50%; transform: translateY(-50%); overflow: visible; stroke: var(--rule); stroke-width: 2; stroke-linecap: round }
.flow-line .lit { stroke: var(--accent); stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .4s }
.done .lit { stroke-dashoffset: 0 }
.explanation { color: var(--sub); text-align: center; padding: .85em; border-block: 1px solid var(--rule) }
@media (prefers-reduced-motion: no-preference) {
  .explanation p { animation: appear-up .3s ease both }
}
.vertical { flex-direction: column; gap: 1.35em }
.vertical button { flex-direction: row; gap: 1em; padding: .55em 1em }
.vertical .flow-line { width: 1.35em; right: auto; top: -.75em; left: 50%; transform: translate(-50%,-50%) rotate(90deg) }
@container (width < 23em) {
  .flow-lane { flex-direction: column; gap: 1.35em }
  .flow-lane button { flex-direction: row; gap: 1em; padding: .55em 1em }
  .flow-line { width: 1.35em; right: auto; top: -.75em; left: 50%; transform: translate(-50%,-50%) rotate(90deg) }
}
.flow-lane button { transition: background-color .3s, box-shadow .3s, border-color .34s }
.flow-lane button.done:not([aria-current]) { background: var(--wash); border-color: var(--wash-edge) }
.flow-lane button span { background: var(--faint); display: grid; place-items: center; min-width: 2.1em; height: 2.1em; border-radius: 50%; font-size: .82em; font-weight: 650; opacity: 1 }
.flow-lane button[aria-current] span { background: color-mix(in srgb,var(--accent-ink) 12%,transparent); animation: stage-tick .42s var(--glide) }
.flow-lane button[aria-current] { box-shadow: inset 0 1px #fff4,0 .35em 1em var(--wash) }
.flow .explanation { border: 0; background: var(--wash); color: var(--ink); border-radius: min(.86em,var(--control-round)); padding: 1em 1.25em }
.flow .explanation p { text-wrap: pretty }
</style>
