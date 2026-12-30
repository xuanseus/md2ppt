<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { useDataFocus } from '../useDataFocus'
import { computed, useId } from 'vue'
import type { BlockNode } from '../../engine/model'
import { pointsOf } from '../data'

const { block } = defineProps<{ block: BlockNode }>()
const id = useId()
const data = pointsOf(block)
const bar = block.props.type === 'bar'
const { selected, guided, select, preview } = useDataFocus(block, data.length - 1)
const point = computed(() => data[selected.value])
const values = data.map(p => p.value)
const min = Math.min(...values, bar ? 0 : Infinity)
const max = Math.max(...values, bar ? 0 : -Infinity)
const spread = max - min
const y = (value: number) => spread ? 92 - (value - min) / spread * 80 : 50
const x = (i: number) => bar || data.length === 1 ? (i + .5) * 100 / data.length : 100 * i / (data.length - 1)
const line = data.map((d, i) => (i ? 'L' : 'M') + x(i) + ',' + y(d.value)).join(' ')
// Split at the midpoint between samples. Only the outer half-cell of a line
// chart needs clipping. Keep its marker exactly on the first or last sample.
const cells = data.map((_, i) => {
  const left = i ? (x(i - 1) + x(i)) / 2 : 0
  const right = i === data.length - 1 ? 100 : (x(i) + x(i + 1)) / 2
  return {
    left: left + '%', width: right - left + '%', '--delay': Math.min(i * 40, 500) + 'ms',
    '--marker': (x(i) - left) / (right - left) * 100 + '%',
  }
})
const compactLabels = data.length <= 7 && data.every(p => p.label.length <= 3)
const tickCount = compactLabels ? data.length : Math.min(5, data.length)
const ticks = new Set(Array.from({ length: tickCount }, (_, i) =>
  Math.round(i * (data.length - 1) / Math.max(1, tickCount - 1))))
const format = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
</script>

<template>
  <section class="md-tile chart" :aria-label="block.props.title || '图表'">
    <template v-if="point">
      <header>
        <h3>{{ block.props.title || '数据' }}</h3>
        <output v-shift:value="selected"><span>{{ point.label }}</span> <b>{{ format(point.value) }}</b> {{ block.props.unit }}</output>
      </header>
      <div class="plot" :class="{ 'is-bar': bar, guided }" :style="{ '--cursor': x(selected)+'%', '--height': y(point.value)+'%' }">
        <svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="var(--accent)" stop-opacity=".44" />
              <stop offset="1" stop-color="var(--accent)" stop-opacity=".01" />
            </linearGradient>
          </defs>
          <path v-for="grid in [12, 52, 92]" :key="grid" :d="'M0 '+grid+' H100'" class="guide" vector-effect="non-scaling-stroke" />
          <template v-if="!bar && data.length > 1">
            <path v-if="guided" class="ghost" :d="line" fill="none" vector-effect="non-scaling-stroke" />
            <path class="area" :d="line + ' L100,100 L0,100 Z'" :fill="'url(#'+id+')'" />
            <path class="trace" :d="line" fill="none" vector-effect="non-scaling-stroke" />
          </template>
          <line v-if="bar" x1="0" x2="100" :y1="y(0)" :y2="y(0)" stroke="var(--sub)" stroke-width=".5" />
        </svg>
        <div v-if="!bar" class="cursor" aria-hidden="true"><i /></div>
        <button v-for="(p, i) in data" :key="i" type="button" :aria-label="p.label + ' ' + p.value + block.props.unit"
          :aria-pressed="i === selected" class="point" :class="{ upcoming: guided && i>selected }" :style="cells[i]"
          @pointerenter="preview(i)" @click="select(i)" @focus="preview(i)">
          <span v-if="bar" class="column" :style="{ top: Math.min(y(0), y(p.value))+'%', height: Math.abs(y(0)-y(p.value))+'%', transformOrigin: p.value >= 0 ? 'bottom' : 'top' }" />
          <span v-else-if="i !== selected" class="dot" :style="{ top: y(p.value)+'%' }" />
        </button>
      </div>
      <footer :style="{ '--tick-width': (bar ? 96 / tickCount : 47 / Math.max(tickCount - 1, 1))+'%' }" :class="{ short: compactLabels }">
        <span v-for="(p, i) in data" v-show="ticks.has(i)"
          :key="i" :class="{ chosen: i===selected }" :style="{ left: x(i)+'%', transform: 'translateX('+(bar || data.length === 1 ? -50 : i === 0 ? 0 : i === data.length - 1 ? -100 : -50)+'%)' }">
          {{ p.label }}
        </span>
      </footer>
    </template>
    <p v-else class="md-fallback">每行填写一组数据，例如「- 周一 | 24」</p>
  </section>
</template>

<style scoped>
.chart { gap: .6em; padding: 1.35em 1.5em; min-height: 11em; overflow: clip }
header, output { display:flex; justify-content: space-between; gap: .45em; align-items: baseline; flex-wrap: wrap }
output { font-size: .88em; color: var(--sub); line-height: 1.3 }
output span { font-size: .92em; margin-right: .24em }
.plot { position: relative; flex: 1 1 auto; min-height: max(4.4em, 21cqw) }
svg { position: absolute; width: 100%; height: 100%; overflow: visible }
.guide { stroke: currentColor; opacity: .17; stroke-dasharray: 3 4 }
.trace { stroke: var(--accent); stroke-linecap: round; stroke-linejoin: round; stroke-width: max(.16em,1.4px) }
.point { position: absolute; height: 100%; top: 0; display: grid; justify-items: center; cursor: crosshair }
.point:focus-visible { outline-offset: 0 }
.column { position: absolute; width: 56%; min-height: 1px; background: var(--accent); opacity: .65 }
.point[aria-pressed=true] .column { opacity: 1 }
.dot { position: absolute; left: var(--marker); translate: -50% -50%; width: .42em; height: .42em; border-radius: 50%; background: var(--accent); opacity: .88; border: .055em solid var(--panel); transition: opacity .15s }
:global(.only-block .md-single > [data-block=chart] .chart .plot) { min-height: max(11em,32cqw) }
.upcoming .column { opacity: .32 }
.upcoming .dot { opacity: .95; background: color-mix(in srgb, var(--sub) 62%, var(--panel)) }
.column { transition: opacity .24s, background-color .25s; border-radius: .33em .33em .1em .1em }
.column, .point[aria-pressed=true] .column { background-image: linear-gradient(to bottom, #fff3, transparent 62%); box-shadow: inset 0 1px #fff4 }
.ghost { stroke: color-mix(in srgb, var(--sub) 50%, var(--panel)); stroke-linejoin: round; stroke-width: max(.115em,1.4px) }
.guided :is(.trace,.area) { clip-path: inset(-6px calc(100% - var(--cursor) - 1px) -6px -6px); animation: none; transition: clip-path .42s var(--glide) }
.cursor { position: absolute; inset: 0 auto 0 var(--cursor); pointer-events: none; transition: left .42s var(--glide); z-index: 1 }
.cursor::before { content: ''; position: absolute; left: -.03em; top: var(--height); bottom: 0; width: .06em; background: linear-gradient(var(--accent),transparent); transition: top .42s var(--glide) }
.cursor i {
  display: block; position: absolute; top: var(--height); translate: -50% -50%; transition: top .42s var(--glide);
  background: var(--accent); border: .12em solid var(--panel); outline: .08em solid var(--accent);
  box-shadow: 0 0 0 .33em var(--wash-edge); border-radius: 50%; width: .63em; height: .63em;
}
header h3 { font-size: 1.14em; font-weight: 680 }
output b { font-weight: 620; font-size: 1.32em; letter-spacing: -.028em; color: var(--strong) }
footer .chosen { color: var(--strong); font-weight: 620 }
footer { font-size: .78em; color: var(--sub); height: 1.3em; position: relative }
footer span { position: absolute; white-space: nowrap; max-width: var(--tick-width); overflow: hidden; text-overflow: ellipsis }
footer :not(:first-child,:last-child) { max-width: calc(var(--tick-width) * 1.36) }
@container (width < 25em) {
  footer.short:has(> :nth-child(6)) span:nth-child(even):not(:last-child,.chosen) { visibility: hidden }
  footer.short span { max-width: max(var(--tick-width), 3em) }
}
@media (prefers-reduced-motion: no-preference) {
  .plot:not(.guided) .trace { animation: chart-draw .82s cubic-bezier(.33, .03, .17, 1) both }
  .area { animation: chart-fade .76s .14s both }
  .column { animation: chart-grow .55s var(--delay) cubic-bezier(.2,.7,.2,1) both }
}
@keyframes chart-draw { from { clip-path: inset(-4px 100% -4px -4px) } to { clip-path: inset(-4px) } }
@keyframes chart-fade { from { opacity: 0 } }
@keyframes chart-grow { from { transform: scaleY(0) } }
</style>
