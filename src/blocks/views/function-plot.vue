<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { fmt } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const quad = block.props.type==='quadratic'
const a = ref(+block.props.a), b = ref(+block.props.b), x = ref(+block.props.x)
const f = (n:number)=>a.value*(quad?n*n:Math.sin(n))+b.value
const y = computed(()=>f(x.value))
const px = (n:number)=>240+n*52
const py = (n:number)=>120-n*24
const curve = computed(()=>Array.from({length:321},(_,i)=>{
  const t = i/40-4
  return px(t)+','+py(f(t))
}).join(' '))
const formula = computed(()=>'y = '+fmt(a.value)+(quad?' x²':' sin(x)')+(b.value<0?' − ':' + ')+fmt(Math.abs(b.value)))
const grid = [-4,-3,-2,-1,0,1,2,3,4]
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><strong class="w-mono">{{ formula }}</strong></WidgetHead>
    <div class="equation">
      <svg viewBox="0 0 480 240" role="img" :aria-label="formula">
        <g v-for="n in grid" :key="n" :class="{axis:n===0}">
          <line :x1="px(n)" y1="12" :x2="px(n)" y2="228"/>
          <line x1="12" :y1="py(n)" x2="468" :y2="py(n)"/>
          <text v-if="n" :x="px(n)" y="137">{{ n }}</text>
          <text v-if="n" x="227" :y="py(n)+4">{{ n }}</text>
        </g>
        <polyline :points="curve" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
        <path :d="'M'+px(x)+' 120 V'+py(y)+' H240'" stroke="var(--sub)" fill="none" stroke-dasharray="4 4"/>
        <circle :cx="px(x)" :cy="py(y)" r="6" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/>
      </svg>
      <div class="w-col">
        <label><span class="w-row">系数 a <b>{{ fmt(a) }}</b></span><input class="w-range" type="range" v-rail v-model.number="a" min="-3" max="3" step=".1" aria-label="系数 a"></label>
        <label><span class="w-row">平移 b <b>{{ fmt(b) }}</b></span><input class="w-range" type="range" v-rail v-model.number="b" min="-3" max="3" step=".1" aria-label="平移 b"></label>
        <label><span class="w-row">取值 x <b>{{ fmt(x) }}</b></span><input class="w-range" type="range" v-rail v-model.number="x" min="-4" max="4" step=".1" aria-label="取值 x"></label>
        <output aria-live="polite">y ≈ {{ fmt(y,3) }}</output>
        <small class="w-note" v-if="Math.abs(y)>5">取值超出图中纵轴范围</small>
      </div>
    </div>
  </section>
</template>

<style scoped>
.equation { display: grid; align-items: center; grid-template-columns: minmax(0,2.35fr) minmax(0,1fr); gap: 1.5em; padding-top: .9em }
svg { width: 100%; border-radius: .7em; background: var(--faint); overflow: hidden }
line { stroke: var(--rule) }
.axis line { stroke: var(--sub); stroke-width: 1.4 }
text { text-anchor: middle; font: 11px var(--mono); fill: var(--sub) }
output { color: var(--strong); font: 600 1.25em var(--mono) }
@container (width < 32em) { .equation { grid-template-columns: 1fr } }
</style>
