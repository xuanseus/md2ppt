<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf, tagList } from '../helpers'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const rows = rowsOf(block)
</script>

<template>
  <section class="mindmap">
    <div class="map">
      <strong class="root">{{ block.props.title }}</strong>
      <div class="branches" data-stagger>
        <button v-for="([label],i) in rows" :key="i" class="w-choice" type="button"
          :aria-current="i===step?'step':undefined" @click="setStep(i)">{{ label }}</button>
      </div>
      <div :key="step" class="leaves w-fade">
        <span :style="{ '--index':i }" v-for="(leaf,i) in tagList(rows[step]?.[1])" :key="i">{{ leaf }}</span>
      </div>
    </div>
    <StepControls :step="step" :count="block.count" @change="setStep" />
  </section>
</template>

<style scoped>
.mindmap { display: grid; gap: 1.5em }
.mindmap > :last-child { justify-self: center }
.map { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); align-items: center; column-gap: 3em; width: 100% }
.root { display: block; padding: 1.2em .45em; text-align: center; color: var(--accent-ink); background: var(--accent); border-radius: var(--tile-radius); font-size: 1.24em }
.branches, .leaves { display: grid; gap: .9em; position: relative }
.branches::before,.leaves::before { content: ''; position: absolute; top: 0; bottom: 0; left: -1.5em; width: .1em; background: linear-gradient(transparent 0%,var(--rule) 16% 84%, transparent 100%) }
.branches::after,.leaves::after { content: ''; position: absolute; top: 50%; left: -3em; width: 1.5em; height: .1em; background: var(--rule) }
.branches button, .leaves span { position: relative; justify-content: center; text-align: center }
.leaves span { border: 1px solid var(--rule); padding: .56em; border-radius: .6em }
.branches button::before,.leaves span::before { content: ''; position: absolute; left: -1.6em; width: 1.6em; top: 50%; height: .1em; background: var(--rule) }
.branches [aria-current]::before,.leaves span::before { background: var(--accent) }
@container (width < 24em) { .map { font-size: .79em } }
.root { border-radius: min(1em,var(--tile-radius)); box-shadow: inset 0 1px #fffa, 0 .38em 1.1em var(--wash) }
.leaves span { background: var(--panel); border-color: var(--hairline); animation: stage-settle .34s calc(min(var(--index),6)*54ms) var(--glide) backwards }
.branches [aria-current]::before,.leaves span::before { transform-origin: left; animation: stage-scan .38s var(--glide) backwards }
.leaves::after { background: var(--accent) }
.branches [aria-current] { font-weight: 680 }
</style>
