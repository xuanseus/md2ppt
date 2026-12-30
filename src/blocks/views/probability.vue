<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { Dices, RotateCcw } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { fmt, hue, percent } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const counts = ref([0,0,0,0,0,0])
const last = ref(0)
const trials = computed(()=>counts.value.reduce((a,b)=>a+b,0))
const peak = computed(()=>Math.max(1,trials.value/6,...counts.value))
function roll(times:number) {
  const next = counts.value.slice()
  for(let i=0;i<times;i++) {
    last.value=Math.floor(Math.random()*6)+1
    next[last.value-1]++
  }
  counts.value=next
}
function reset(){ counts.value.fill(0); last.value=0 }
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <small aria-live="polite">共 {{ fmt(trials) }} 次<span v-if="last"> · 上次 {{ last }} 点</span></small>
    </WidgetHead>
    <div class="bars">
      <div class="bar" v-for="(count,i) in counts" :key="i">
        <b v-shift:value="count">{{ count }}</b>
        <div class="column"><i :style="{height:count*100/peak+'%',background:hue(i)}"/></div>
        <strong :class="{accent:last===i+1}" v-shift:tick="last===i+1 ? trials : 0">{{ i+1 }}</strong>
        <small>{{ percent(count,trials) }}</small>
      </div>
      <div class="target" v-if="trials" :style="{bottom:(trials/6/peak)*8+'em'}"></div>
    </div>
    <div class="w-row">
      <div class="w-line">
        <button class="w-primary" type="button" @click="roll(1)"><Dices />掷一次</button>
        <button class="w-choice" type="button" @click="roll(+block.props.batch)">掷 {{ block.props.batch }} 次</button>
        <button class="w-choice" type="button" aria-label="清空结果" @click="reset"><RotateCcw /></button>
      </div>
      <small class="w-note">虚线标出理论均值　1/6</small>
    </div>
  </section>
</template>

<style scoped>
.bars { position: relative; display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); gap: .5em; margin-block: 1em }
.bar { display: grid; justify-items: center; grid-template-rows: 1.8em 8em 2.6em 1.7em; align-items: center; font-variant-numeric: tabular-nums }
.column { display: flex; align-items: end; width: 69%; max-width: 3.9em; height: 100%; border-radius: .42em; background: var(--faint) }
i { display: block; width: 100%; border-radius: .42em; transition: height .32s ease-out }
.bar strong { display: grid; place-items: center; border: 1px solid var(--rule); border-radius: .44em; width: 1.82em; aspect-ratio: 1 }
small { color: var(--sub) }
.accent { background: var(--accent); color: var(--accent-ink) }
.target { position: absolute; left: 0; right: 0; margin-bottom: 4.3em; border-top: .11em dashed var(--sub); transition: bottom .32s }
.bar .column { border-radius: .65em; background: var(--muted-panel) }
.column i { border-radius: .55em; box-shadow: inset 0 .06em #fff3; transition: height .45s var(--glide) }
.bar b { font-weight: 660 }
.bar strong { border-radius: .54em; transition: color .2s, background-color .2s }
.bar strong.accent { box-shadow: 0 .12em .45em var(--wash-edge) }
.bars .target { border-top-width: .08em; pointer-events: none; transition: bottom .45s var(--glide) }
@container stage (aspect-ratio >= 5/4) {
  .md-grid .md-tile { padding: 1em 1.18em; gap: .55em }
  .md-grid .bars { margin-block: .25em }
  .md-grid .w-note { font-size: .8em }
}
</style>
