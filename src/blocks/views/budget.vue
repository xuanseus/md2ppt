<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { RotateCcw } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, bounded, hue, num } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { target, unit } = block.props
const amounts = rowsOf(block).map(([label,amount])=>({ label, value:bounded(num(amount),0,+target) }))
const selected = ref(amounts.map(a=>a.value))
const used = computed(()=>selected.value.reduce((sum,v)=>sum+v,0))
const balance = computed(()=>+target-used.value)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><button type="button" class="w-choice" @click="selected=amounts.map(a=>a.value)"><RotateCcw />还原</button></WidgetHead>
    <div class="w-row">
      <strong class="w-figure">{{ fmt(used) }}<small class="w-unit">/ {{ fmt(+target) }} {{ unit }}</small></strong>
      <output :class="balance<0?'w-bad':'w-ok'" aria-live="polite">{{ balance<0?'超支':'剩余' }} {{ fmt(Math.abs(balance)) }} {{ unit }}</output>
    </div>
    <div class="strip" aria-hidden="true"><i v-for="(amount,i) in selected" :key="i" :style="{ background:hue(i),width:amount*100/Math.max(+target,used)+'%' }"/></div>
    <label class="allocation" v-for="(a,i) in amounts" :key="i">
      <span><i :style="{background:hue(i)}"/>{{ a.label }}</span>
      <input class="w-range" v-model.number="selected[i]" type="range" v-rail :aria-label="a.label" min="0" :max="+target" step="1" :style="{'--rail':hue(i)}">
      <strong>{{ fmt(selected[i]) }} {{ unit }}</strong>
    </label>
  </section>
</template>

<style scoped>
.strip { display: flex; background: var(--rule); border-radius: .33em; overflow: hidden; height: 1.3em; margin-block: 1em }
.strip i { transition: width .16s }
.allocation { display: grid; align-items: center; grid-template-columns: minmax(5em, .85fr) 2fr minmax(5em, .9fr); gap: .7em }
.allocation span { display: flex; align-items: center; gap: .5em }
.allocation i { border-radius: 50%; width: .72em; height: .72em; flex-shrink: 0 }
.allocation strong { text-align: end; font-variant-numeric: tabular-nums }
.w-choice { font-size: .83em; padding: .46em .8em }
</style>
