<script setup lang="ts">
import { useDataFocus } from '../useDataFocus'
import type { BlockNode } from '../../engine/model'
import { pointsOf } from '../data'
const { block } = defineProps<{ block: BlockNode }>()
const points = pointsOf(block)
const { selected, preview, select } = useDataFocus(block)
const limit = +block.props.max
const vector = (i: number, r: number) => {
  const a = (i / points.length - .25) * Math.PI * 2
  return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r]
}
const scaled = (n: number) => Math.min(1,Math.max(0,n/limit))
const shape = (radius?: number) => points.map((p,i) => vector(i, radius ?? 74*scaled(p.value)).join(',')).join(' ')
</script>

<template>
  <section class="md-tile radar">
    <header><h2>{{ block.props.title || '维度分析' }}</h2><small>满分 {{ limit }}</small></header>
    <div v-if="points.length >= 3" class="body">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <polygon v-for="i in 5" :key="i" :points="shape(i*14.8)" class="mesh" />
        <line v-for="(_,i) in points" :key="'ray'+i" x1="100" y1="100"
          :x2="vector(i,74)[0]" :y2="vector(i,74)[1]" :stroke="selected===i ? 'var(--accent)' : 'var(--rule)'" />
        <polygon :points="shape()" class="area" />
        <line class="sweep" x1="100" y1="100" x2="100" y2="26" :style="{ rotate: (360 * selected / points.length)+'deg' }" />
        <g v-for="(p,i) in points" :key="'dot'+i" @pointerenter="preview(i)" @click.stop="select(i)">
          <circle :cx="vector(i,74*scaled(p.value))[0]" :cy="vector(i,74*scaled(p.value))[1]"
            :r="i===selected ? 5 : 3.3" stroke="var(--panel)" stroke-width="1.6" fill="var(--accent)" />
          <text :x="vector(i,89)[0]" :y="vector(i,89)[1]" :fill="selected===i ? 'var(--strong)' : 'var(--sub)'"
            text-anchor="middle" dominant-baseline="central">{{ i+1 }}</text>
        </g>
      </svg>
      <div class="list" data-stagger>
        <button v-for="(p,i) in points" :key="i" type="button" :aria-pressed="selected===i"
          @click="select(i)" @focus="preview(i)" @pointerenter="preview(i)">
          <small>{{ String(i+1).padStart(2,'0') }}</small>
          <span>{{ p.label }}</span>
          <i><b :style="{ width: scaled(p.value)*100+'%' }" /></i>
          <strong>{{ p.value }}</strong>
        </button>
      </div>
    </div>
    <p v-else class="md-fallback">至少需要三行「维度 | 分数」</p>
  </section>
</template>
<style scoped>
header { display: flex; align-items: center; justify-content: space-between; gap: .6em }
small { color: var(--sub) }
.body { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 1em }
svg { width: min(100%, 16em); justify-self: center }
.mesh { stroke: var(--rule); stroke-width: 1; fill: var(--faint); fill-opacity: .3 }
line, circle { transition: r .2s,stroke .2s }
.area { fill: color-mix(in srgb,var(--accent) 26%,transparent); stroke: var(--accent); stroke-width: 2; transform-origin: center; animation: expand .68s cubic-bezier(.25,.76,.16,1) both }
text { font-weight: 600; font-size: 10px }
g { cursor: pointer }
.list { display: grid; gap: .22em }
.list button { display: flex; align-items: center; width: 100%; gap: .85em; padding: .52em .72em; border-radius: .5em; transition: background-color .2s }
.list [aria-pressed=true] { background: var(--faint); color: var(--strong) }
.list strong { width: 2.2em; text-align: end }
.list small { font: .8em var(--mono) }
.list i { flex: 1; height: .36em; border-radius: 1em; overflow: hidden; background: var(--rule) }
.list b { display: block; height: 100%; background: var(--accent); transform-origin: left; animation: expand .7s ease-out both }
@keyframes expand { from { opacity: 0; transform: scale(.3) } }
@container (width < 26em) {
  .body { grid-template-columns: minmax(0,1fr) }
  svg { width: min(100%,12em) }
  .list { grid-template-columns: repeat(2,minmax(0,1fr)) }
  .list button { gap: .42em; font-size: .86em }
}
.sweep { transform-origin: center; stroke: var(--accent); stroke-width: 1.4; transition: rotate .42s var(--glide) }
.list button[aria-pressed=true] { background: var(--wash); color: var(--strong) }
.list button[aria-pressed=true] b { animation: stage-scan .38s var(--glide); transform-origin: left }
.area { fill: color-mix(in srgb,var(--accent) 18%,transparent) }
.list strong { font-size: 1.05em; font-weight: 680 }
</style>
