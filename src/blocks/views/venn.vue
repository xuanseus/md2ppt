<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const sets = rowsOf(block).slice(0,3)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="venn">
      <svg viewBox="0 0 300 180" aria-hidden="true">
        <circle pathLength="1" cx="105" cy="90" r="82" :class="{ lit:step===0 }" />
        <circle pathLength="1" cx="195" cy="90" r="82" :class="{ lit:step===2 }" />
        <path pathLength="1" d="M150 21.44 A82 82 0 0 1 150 158.56 A82 82 0 0 1 150 21.44Z" :class="{ lit:step===1 }" />
      </svg>
      <button v-for="([label],i) in sets" :key="i" :aria-current="i===step?'step':undefined" type="button" @click="setStep(i)">
        <small>{{ [block.props.left,'共同点',block.props.right][i] }}</small><strong>{{ label }}</strong>
      </button>
    </div>
    <p v-if="sets[step]" :key="step" class="w-note w-fade">{{ sets[step][1] }}</p>
  </section>
</template>

<style scoped>
.venn { width: min(100%,29em); aspect-ratio: 5/3; position: relative; display: flex; align-items: center; justify-content: center; margin: 1em auto }
svg { width: 100%; height: 100%; position: absolute; inset: 0 }
circle,path { stroke: var(--rule); fill: var(--faint); transition: stroke .28s,fill .28s }
.lit { stroke: var(--accent); fill: color-mix(in srgb,var(--accent) 24%,transparent) }
button { position: relative; width: 25%; padding-block: 1em; color: var(--sub); display: grid; gap: .36em }
button[aria-current] { color: var(--strong) }
strong { font-size: min(3.9cqw,1.28em) }
p { text-align: center }
.venn circle { stroke: var(--hairline); fill: var(--faint) }
.venn .lit { fill: color-mix(in srgb,var(--accent) 20%,transparent); stroke: var(--accent); stroke-width: 1.62; stroke-dasharray: 1; animation: stage-draw .64s var(--glide) backwards }
.venn button[aria-current] strong { animation: stage-tick .34s var(--glide) }
.venn + p { font-size: 1em; padding: .85em; border-block: 1px solid var(--hairline) }
</style>
