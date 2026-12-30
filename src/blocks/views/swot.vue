<script setup lang="ts">
import { hue } from '../helpers'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const items = rowsOf(block).slice(0,4)
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="matrix" data-stagger>
      <button v-for="([label,detail],i) in items" :key="i" class="w-choice" :style="{ '--quadrant':hue(i) }" type="button"
        :aria-current="i === step ? 'step' : undefined" @click="setStep(i)">
        <b>{{ 'SWOT'[i] }}</b><span><strong>{{ label }}</strong><small>{{ detail }}</small></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.matrix { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: .82em; margin-top: 1.2em }
.matrix button { padding: 1.3em; min-height: 7.5em; gap: 1.1em; align-items: flex-start }
b { font-size: clamp(1.5em,7cqw,3em); line-height: 1; color: var(--strong); opacity: .6 }
[aria-current] b { opacity: 1 }
strong { font-size: 1.2em }
small { display: block; margin-top: .55em; color: var(--sub); line-height: 1.6; font-size: .9em }
@container (width < 27em) { .matrix button { flex-direction: column; padding: .86em; gap: .6em } }
.matrix .w-choice { border-color: var(--hairline); background: var(--panel); box-shadow: var(--elevation) }
.matrix .w-choice b { color: color-mix(in srgb,var(--quadrant) 78%,var(--ink)); font-weight: 750; opacity: .8 }
.matrix .w-choice[aria-current] { color: var(--ink); background: color-mix(in srgb,var(--quadrant) 12%,var(--panel)); border-color: var(--quadrant); box-shadow: inset .19em 0 var(--quadrant) }
.matrix [aria-current] b { opacity: 1; animation: stage-tick .36s var(--glide) }
.matrix strong { font-size: 1.12em }
</style>
