<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { itemsOf, type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { parts } from '../data'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const items = itemsOf(block).map(parts)
</script>

<template>
  <section class="md-tile timeline">
    <header>
      <h2>{{ block.props.title || '时间线' }}</h2>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </header>
    <ol v-if="items.length" :class="{ vertical: block.props.direction === 'vertical' || items.length > 6 }" data-stagger>
      <li v-for="([date, title],i) in items" :key="i" :class="{ passed: i <= step }">
        <button type="button" :aria-current="i === step ? 'step' : undefined" @click="setStep(i)">
          <time>{{ date }}</time>
          <span class="pin" />
          <strong>{{ title }}</strong>
        </button>
      </li>
    </ol>
    <p v-else class="md-fallback">每行填写时间 | 事件 | 说明</p>
    <div v-if="items[step]" class="context" aria-live="polite">
      <span v-shift:panel="step">{{ items[step][2] || items[step][1] || items[step][0] }}</span>
    </div>
  </section>
</template>

<style scoped>
.timeline { gap: 2.2em; padding: 1.8em }
header { display: flex; justify-content: space-between; flex-wrap: wrap; align-items: center; gap: .6em }
ol { display: flex; list-style: none; align-items: stretch }
li { flex: 1; min-width: 0 }
li button { display: grid; grid-template-rows: 1fr 1em 1fr; gap: .75em; justify-items: center; width: 100%; height: 100% }
time { color: var(--sub); font-family: var(--mono); align-self: end; font-size: .89em }
strong { font-weight: 550; font-size: .98em; padding: 0 .24em }
.pin { display: grid; align-items: center; position: relative; width: 100% }
.pin::before { content: ""; width: 100%; border-top: .14em solid var(--rule); transition: border-color .3s }
.pin::after { content: ""; position: absolute; left: 50%; width: .8em; height: .8em; transform: translateX(-50%); z-index: 1;
  border-radius: 50%; border: .15em solid var(--rule); background: var(--panel); transition: border-color .3s, background .25s, box-shadow .25s }
.passed .pin::before, .passed .pin::after, li button:hover .pin::after { border-color: var(--accent) }
.passed .pin::after { background: var(--accent) }
[aria-current] .pin::after { box-shadow: 0 0 0 .4em color-mix(in srgb, var(--accent) 22%, transparent) }
[aria-current] time, [aria-current] strong { color: var(--strong) }
.context { background: var(--faint); border-radius: .64em; padding: .92em 1.2em }
.context span { display: block; font-weight: 530 }
.timeline .context { border-radius: .84em; background-color: var(--wash); border-inline-start: .16em solid var(--accent) }
.pin::before { border-top: 0; height: .12em; background: linear-gradient(90deg,var(--accent),var(--accent)) left/0 100% no-repeat,var(--rule); transition: background-size .4s var(--glide) }
.passed .pin::before { background-size: 100% 100% }
.passed [aria-current] .pin::before { background-size: 50% 100% }
[aria-current] time { background: var(--wash); font-weight: 640; animation: stage-tick .33s var(--glide) }
time { border-radius: .4em; padding: .18em .42em }
[aria-current] strong { font-weight: 700 }
.vertical { flex-direction: column }
.vertical li button { display: flex; gap: 1em; text-align: left; padding-block: .37em }
.vertical time { min-width: 5em; align-self: center }
.vertical .pin { width: 1.2em }
@container (width < 25em) {
  ol { flex-direction: column }
  li button { display: flex; gap: .7em; text-align: left; padding-block: .35em }
  time { min-width: 4em; align-self: center }
  .pin { width: 1em }
  .timeline { gap: 1em }
}
</style>
