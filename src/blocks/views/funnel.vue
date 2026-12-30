<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { computed } from 'vue'
import type { BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { pointsOf } from '../data'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const data = pointsOf(block).filter(p => p.value >= 0)
const peak = data.reduce((m,p) => Math.max(m,p.value), 1)
const current = computed(() => data[step.value])
const ratio = (value: number, base: number) => base ? +(value/base*100).toFixed(1)+'%' : '—'
</script>

<template>
  <section class="md-tile funnel">
    <header>
      <h2>{{ block.props.title || '转化漏斗' }}</h2>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </header>
    <div v-if="current" class="body">
      <div class="list" data-stagger>
        <button v-for="(p,i) in data" :key="i" type="button" :aria-current="step === i ? 'step' : undefined" @click="setStep(i)">
          <span>{{ p.label }}</span>
          <i><b :style="{ width: p.value / peak * 100 + '%' }" /></i>
          <strong>{{ p.value.toLocaleString() }}</strong>
        </button>
      </div>
      <aside aria-live="polite" v-shift:value="step">
        <span>{{ current.label }}</span>
        <strong>{{ current.value.toLocaleString() }}<small>{{ block.props.unit }}</small></strong>
        <div><span>相对首步</span> {{ ratio(current.value,data[0].value) }}</div>
        <div><span>相对上步</span> {{ step ? ratio(current.value,data[step-1].value) : '—' }}</div>
      </aside>
    </div>
    <p v-else class="md-fallback">请按阶段填写非负数值</p>
  </section>
</template>
<style scoped>
.funnel { gap: 1.8em }
header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .5em }
.body { display: grid; grid-template-columns: minmax(0,1.85fr) minmax(0,1fr); gap: 1.2em }
.list { display: grid; gap: .2em }
.list button { display: grid; align-items: center; grid-template-columns: 5em 1fr 3.5em; text-align: left; gap: .8em; padding: .52em .46em; border-radius: .45em }
.list i { display: flex; justify-content: center; height: 2.2em }
.list b { display: block; clip-path: polygon(0 0,100% 0,calc(100% - min(8%,.62em)) 100%, min(8%,.62em) 100%); background: var(--accent); opacity: .42; transition: opacity .3s }
.list strong { text-align: right }
button:hover, [aria-current] { background: var(--faint) }
[aria-current] b { opacity: 1 }
aside { display: flex; justify-content: center; flex-direction: column; gap: .5em; background: var(--faint); padding: 1em; border-radius: .82em }
aside span { color: var(--sub); font-size: .84em }
aside strong { color: var(--strong); font-size: clamp(1.6em,6cqw,2.85em); letter-spacing: -.04em;  padding-bottom: .3em }
aside strong small { font-size: .46em; margin-left: .25em; letter-spacing: 0 }
aside div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: .5em }
@container (width < 30em) {
  .body { grid-template-columns: minmax(0,1fr) }
  .list { font-size: .9em }
  aside { display: grid; grid-template-columns: 1fr 1fr; align-items: center }
  aside strong { padding: 0 }
}
.list button { border: 1px solid transparent; transition: border-color .26s, background-color .26s, color .22s }
.list button[aria-current] { border-color: var(--wash-edge); background: var(--wash) }
.list button[aria-current] b { transform-origin: left; animation: stage-scan .44s var(--glide) backwards }
aside { border-left: 1px solid var(--hairline); padding-left: 1.24em }
aside strong { line-height: 1.24 }
@container (width < 24em) { aside { padding-left: .2em; border-left: 0 } }
</style>
