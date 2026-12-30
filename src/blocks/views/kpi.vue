<script setup lang="ts">
import { useLinkedIndex } from '../../engine/runtime'
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, percent, spark, parseNumbers } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block).map(([label,data,unit])=>{
  const values = parseNumbers(data)
  const latest = values.at(-1) ?? 0
  const prev = values.at(-2) ?? 0
  return { label,values,latest,prev,unit,delta:latest-prev }
})
const active = useLinkedIndex(block, rows.map(row => row.label))
const detail = computed(()=>rows[active.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div class="w-responsive" data-stagger>
      <button type="button" v-for="(r,i) in rows" :key="i" :aria-pressed="active===i" class="w-choice stat" @click="active=i">
        <span class="w-note">{{ r.label }}</span>
        <strong>{{ fmt(r.latest) }} <small>{{ r.unit }}</small></strong>
        <svg viewBox="-2 -3 104 42" preserveAspectRatio="none" aria-hidden="true">
          <polyline pathLength="1" :points="spark(r.values)" fill="none" :stroke="r.delta>=0?'var(--good)':'var(--bad)'" vector-effect="non-scaling-stroke" stroke-width="2.2" stroke-linejoin="round" />
        </svg>
        <span :class="r.delta>=0?'w-ok':'w-bad'">{{ r.delta>0?'+':'' }}{{ percent(r.delta,Math.abs(r.prev)) }}</span>
      </button>
    </div>
    <p class="w-note w-fade" v-if="detail" :key="active">{{ detail.label }} · 上期 {{ fmt(detail.prev) }}，本期 {{ fmt(detail.latest) }}，变化 {{ fmt(detail.delta) }} {{ detail.unit }}</p>
  </section>
</template>

<style scoped>
.stat { flex-direction: column; align-items: stretch; gap: .42em }
.stat strong { font-size: 1.55em; color: var(--ink) }
.stat small { color: var(--sub); font-size: .55em; font-weight: 460 }
.stat svg { width: 100%; height: 3.6em; animation: w-grow .63s ease both }
.stat span:last-child { text-align: right; font-family: var(--mono); font-size: .9em }
p { padding-top: .4em }
.stat { gap: .46em; align-items: stretch; padding: 1.1em }
.stat strong { font-weight: 740; letter-spacing: -.04em }
.stat svg { animation: stage-reveal-line .86s var(--glide) backwards }
.stat[aria-pressed=true] strong { animation: stage-settle .31s var(--glide) backwards }
.w-responsive + .w-note { border-top: 1px solid var(--hairline); padding-top: .88em }
</style>
