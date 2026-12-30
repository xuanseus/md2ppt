<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { useDataFocus } from '../useDataFocus'
import { type BlockNode } from '../../engine/model'
import { pointsOf } from '../data'

const { block } = defineProps<{ block: BlockNode }>()
const points = pointsOf(block).filter(p => p.value > 0)
const total = points.reduce((n,p) => n+p.value,0)
const palette = ['var(--accent)', '#42b5ac', '#8381ed', '#f1b753', '#5a9de7', '#e672a8']
let offset = 0
const arcs = points.map((p, i) => {
  const portion = p.value * 100 / total
  const arc = { ...p, portion, offset, color: palette[i % palette.length] }
  offset += portion
  return arc
})
const { selected, preview, select } = useDataFocus(block)
</script>
<template>
  <section class="md-tile donut">
    <h2 v-if="block.props.title">{{ block.props.title }}</h2>
    <div v-if="arcs.length" class="chart-box">
      <div class="disc">
        <svg viewBox="0 0 132 132" aria-hidden="true">
          <circle v-for="(p,i) in arcs" :key="i" cx="66" cy="66" r="48" transform="rotate(-90 66 66)"
            fill="none" pathLength="100" :stroke-width="+block.props.thickness + (i===selected ? 3 : 0)"
            :stroke="p.color" :stroke-dasharray="(arcs.length === 1 ? 100 : Math.max(p.portion*.85,p.portion-.65))+' 100'"
            :stroke-dashoffset="-p.offset" :opacity="selected === i ? 1 : .54" :style="{ '--start': Math.min(i*70,450)+'ms' }"
            @pointerenter="preview(i)" @click.stop="select(i)" />
        </svg>
        <div v-shift:value="selected" class="center" aria-live="polite">
          <b>{{ +arcs[selected].portion.toFixed(1) }}<small>%</small></b><span>{{ arcs[selected].label }}</span>
        </div>
      </div>
      <div class="legend" data-stagger>
        <button v-for="(p,i) in arcs" :key="i" type="button" :aria-pressed="selected === i"
          @click="select(i)" @focus="preview(i)" @pointerenter="preview(i)">
          <i :style="{background: p.color}" />{{ p.label }}<strong>{{ p.value.toLocaleString() }} {{ block.props.unit }}</strong>
        </button>
      </div>
    </div>
    <p v-else class="md-fallback">每行填写类别和正数，例如「- 步行 | 240」</p>
  </section>
</template>

<style scoped>
.chart-box { display: grid; grid-template-columns: minmax(0,1.15fr) minmax(0,1fr); gap: 1em; align-items: center }
.disc { width: min(100%, 16em); justify-self: center; aspect-ratio: 1; position: relative }
.disc > svg { display: block; width: 100%; height: 100% }
.center { position: absolute; inset: 22%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: .22em; pointer-events: none }
.center b { font-weight: 690; font-size: min(5.8cqw,2.28em); letter-spacing: -.045em; line-height: 1.2 }
.center small { font-size: .62em }
.center span { font-size: .9em; color: var(--sub); max-width: 94%; text-align: center }
.legend { display: grid; gap: .4em }
.legend button { padding: .7em .85em; border-radius: .62em; display: flex; align-items: center; gap: .65em; color: var(--sub); text-align: start }
.legend [aria-pressed=true] { color: var(--ink) }
.legend i { width: .76em; height: .76em; border-radius: 50%; flex: none }
.legend strong { margin-left: auto; font-weight: 600; color: var(--ink); text-align: right }
@container (21em <= width < 30em) {
  .chart-box { grid-template-columns: minmax(0, .94fr) minmax(0, 1.06fr); gap: .32em }
  .center span { font-size: .8em }
  .legend button { font-size: .86em; padding: .52em .42em; gap: .42em }
}
@container (width < 21em) {
  .chart-box { grid-template-columns: minmax(0,1fr); gap: .25em }
  .disc { max-width: 12em }
  .center b { font-size: 1.55em }
  .legend { grid-template-columns: repeat(2,minmax(0,1fr)) }
  .legend button { font-size: .87em; padding: .45em }
}
.disc circle { cursor: pointer; animation: arc-open .72s var(--start) var(--glide) backwards; transition: opacity .26s, stroke-width .32s var(--spring) }
.legend button { border: 1px solid transparent; transition: background-color .22s, border-color .22s, color .22s }
.legend button[aria-pressed=true] { background: var(--wash); border-color: var(--wash-edge) }
.legend button[aria-pressed=true] i { animation: stage-tick .34s var(--glide) }
@keyframes arc-open { from { stroke-dasharray: 0 100; opacity: 0 } }
</style>
