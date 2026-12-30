<script setup lang="ts">
import { useLinkedIndex } from '../../engine/runtime'
import { vShift } from '../../engine/feedback'
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, hue, num } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block).map(([label,start,end]) => ({label, start:num(start),end:num(end)}))
const all = rows.flatMap(r=>[r.start,r.end])
const low = Math.min(...all), high = Math.max(...all)
const y = (n:number) => 9+(high-n)/(high-low || 1)*82
const index = useLinkedIndex(block, rows.map(row => row.label))
const focused = computed(() => rows[index.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><output v-if="focused" v-shift:value="index">{{ focused.label }} · {{ fmt(focused.end-focused.start) }} {{ block.props.unit }}</output></WidgetHead>
    <div class="w-row w-note"><span>{{ block.props.from }}</span><span>{{ block.props.to }}</span></div>
    <div class="slopes">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line v-for="(r,i) in rows" :style="{ '--delay': Math.min(i*55,420)+'ms' }" :key="i" x1="0" x2="100" :y1="y(r.start)" :y2="y(r.end)"
          :stroke="hue(i)" vector-effect="non-scaling-stroke" :stroke-width="index===i?3:1.5" :opacity="index===i?1:.46" />
      </svg>
      <div v-for="(r,i) in rows" :key="i">
        <button type="button" :aria-pressed="index===i" :style="{top:y(r.start)+'%', '--tone':hue(i)}"
          @click="index=i" @focus="index=i" @pointerenter="index=i">{{ r.label }} {{ r.start }}<i /></button>
        <button class="after" type="button" :aria-pressed="index===i" :style="{top:y(r.end)+'%', '--tone':hue(i)}"
          @click="index=i" @focus="index=i" @pointerenter="index=i"><i />{{ r.end }} {{ r.label }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.slopes { position: relative; height: 13em; margin-inline: 25%; border-inline: 1px solid var(--rule) }
svg { height: 100%; width: 100%; animation: w-grow .7s ease-out both }
button { position: absolute; display: flex; gap: .52em; justify-content: flex-end; align-items: center; right: 100%; width: 50%; max-width: 50%; translate: .42em -50%; font-size: .9em; color: var(--sub); white-space: pre-wrap }
button.after { left: 100%; right: auto; translate: -.42em -50%; justify-content: flex-start }
i { width: .85em; height: .85em; border-radius: 50%; background: var(--tone); flex: none }
[aria-pressed=true] { font-weight: 680; color: var(--ink) }
output { font-size: .94em; color: var(--strong) }
.slopes svg { animation: none }
line { animation: stage-reveal-line .64s var(--delay) var(--glide) backwards; transition: stroke-width .3s, opacity .3s }
button[aria-pressed=true] { font-weight: 670 }
button[aria-pressed=true] i { animation: stage-tick .36s var(--glide) }
</style>
