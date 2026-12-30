<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUp, ArrowDown } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block)
const { step, setStep } = useSteps(block)
const frames = computed(() => {
  const items: { label: string; line: number }[] = []
  rows.slice(0,step.value+1).forEach(([op,name],line) => {
    if(op.toLowerCase()==='pop') items.pop()
    else items.push({ label:name || op,line })
  })
  return items.reverse()
})
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="w-grid2">
      <div class="events w-list">
        <button v-for="([op,label],i) in rows" :key="i" type="button" class="w-choice" :aria-current="step===i?'step':undefined" @click="setStep(i)">
          <ArrowUp v-if="op.toLowerCase()==='pop'" /><ArrowDown v-else />{{ label || op }}
        </button>
      </div>
      <div class="memory">
        <span class="w-mono">STACK · {{ frames.length }}</span>
        <TransitionGroup name="frames" tag="ol" class="frames">
          <li v-for="frame in frames" :key="frame.line">{{ frame.label }}</li>
        </TransitionGroup>
      </div>
    </div>
    <p v-if="rows[step]" :key="step" class="w-note w-fade">{{ rows[step][2] || rows[step][0] }}</p>
  </section>
</template>

<style scoped>
.events { font-family: var(--mono); font-size: .88em }
.memory { display: flex; flex-direction: column; text-align: center; gap: .7em; padding: .4em }
.frames { flex: 1; border: .12em solid var(--rule); border-top: none; border-radius: 0 0 .75em .75em; display: flex; flex-direction: column; justify-content: flex-end; gap: .42em; padding: .6em; list-style: none; min-height: 9em }
li { background: var(--faint); padding: .56em; border-radius: .45em; font-family: var(--mono) }
li:first-child { background: var(--accent); color: var(--accent-ink) }
.frames-enter-active,.frames-leave-active,.frames-move { transition: opacity .22s, transform .22s }
.frames-enter-from,.frames-leave-to { opacity: 0; transform: translateY(-1.6em) }
p { text-align: center }
.events .w-choice { gap: .58em }
.events [aria-current] svg { animation: stage-tick .3s var(--glide) backwards }
.frames { background: linear-gradient(0deg,var(--wash),transparent); border-color: var(--wash-edge) }
.frames li { font-size: .91em; background: var(--muted-panel); border: 1px solid var(--hairline) }
.frames li:first-child { background: var(--accent); border-color: transparent; box-shadow: 0 .18em .65em var(--wash-edge) }
.frames-enter-active,.frames-leave-active,.frames-move { transition: opacity .25s, transform .34s var(--spring) }
</style>
