<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const data = rowsOf(block)
const { step, setStep } = useSteps(block)
const x = (i: number) => 44 + Math.floor(i/2)*240/Math.max(1,Math.ceil(data.length/2))
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="bone">
      <svg viewBox="0 0 360 150" aria-hidden="true">
        <path d="M6 75H321M312 68L321 75 312 82" fill="none" stroke="var(--sub)" stroke-width="1.6" />
        <line pathLength="1" :class="{ lit:i===step }" v-for="(_,i) in data" :key="i" :x1="x(i)" :y1="i%2 ? 118 : 32" :x2="x(i)+29" y2="75"
          :stroke="i===step?'var(--accent)':'var(--rule)'" :stroke-width="step===i?2.2:1.4"/>
      </svg>
      <button v-for="([label],i) in data" :key="i" type="button" :aria-current="i===step?'step':undefined"
        :style="{left:x(i)/360*100+'%',top:i%2?'85%':'15%'}" @click="setStep(i)">{{ label }}</button>
      <strong>{{ block.props.result }}</strong>
    </div>
    <p v-if="data[step]" class="w-panel w-fade" :key="step">{{ data[step][0] }} · {{ data[step][1] }}</p>
  </section>
</template>

<style scoped>
.bone { position: relative; aspect-ratio: 360/150; margin-block: 1em }
svg { width: 100%; height: 100% }
line { transition: stroke .24s }
button, strong { position: absolute; translate: -50% -50%; padding: .5em .82em; border-radius: .65em; background: var(--panel); border: 1px solid var(--rule); font-size: min(3.1cqw,1em) }
button:hover { color: var(--strong) }
button[aria-current] { background: var(--accent); color: var(--accent-ink); font-weight: 650 }
strong { top: 50%; right: 0; translate: 0 -50%; max-width: 23%; color: var(--strong); text-align: center; border-color: var(--accent) }
p { text-align: center }
.bone line.lit { stroke-dasharray: 1; animation: stage-draw .45s var(--glide) backwards }
.bone button { transition: color .25s, background-color .25s }
.bone button[aria-current] { border-radius: .6em; animation: stage-tick .32s var(--glide) }
.bone + p { padding: .86em 1.15em; background-color: var(--wash); border-left: .15em solid var(--accent) }
</style>
