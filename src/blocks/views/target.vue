<script setup lang="ts">
import { vTravel, vShift } from '../../engine/feedback'
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, bounded, percent, num } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block).map(([label,v,goal]) => ({ label, actual:Math.max(0,num(v)), goal:Math.max(0,num(goal)) }))
const max = Math.max(1,...rows.flatMap(d => [d.actual,d.goal]))
const ratio = ref(false)
</script>

<template>
  <section class="md-tile targets">
    <WidgetHead :title="block.props.title">
      <div class="w-switch" v-travel="ratio">
        <button type="button" :aria-pressed="!ratio" @click="ratio=false"><i v-if="!ratio" class="selection-lens" data-travel="lens" aria-hidden="true" />实际值</button>
        <button type="button" :aria-pressed="ratio" @click="ratio=true"><i v-if="ratio" class="selection-lens" data-travel="lens" aria-hidden="true" />达成率</button>
      </div>
    </WidgetHead>
    <div class="w-col measures" data-stagger>
      <div v-for="(r,i) in rows" :key="i" class="target-row" :style="{ '--start': Math.min(i*65,400)+'ms' }">
        <span>{{ r.label }}</span>
        <div class="track">
          <b :class="{ reached: r.goal && r.actual>=r.goal }"
            :style="{width:(ratio ? r.goal ? bounded(r.actual/r.goal*100) : 0 : r.actual*100/max)+'%'}" />
          <i :style="{ left:(ratio ? 100 : r.goal*100/max)+'%' }" />
        </div>
        <strong v-shift:value="ratio">{{ ratio ? percent(r.actual,r.goal) : fmt(r.actual)+' / '+fmt(r.goal) }}</strong>
      </div>
    </div>
    <footer class="w-note"><i /> 目标线 <span v-if="block.props.unit">· {{ block.props.unit }}</span></footer>
  </section>
</template>

<style scoped>
.target-row { display: grid; align-items: center; grid-template-columns: 5em minmax(0,1fr) 7em; gap: .95em; padding: .54em 0 }
.track { position: relative; background: var(--faint); height: 1em; border-radius: .2em }
.track b {
  display: block; height: 100%; background: var(--accent); border-radius: inherit; transform-origin: left;
  animation: w-grow .6s var(--start) ease-out backwards; transition: width .5s var(--glide); box-shadow: inset 0 .06em #fff3;
}
.track .reached { background: var(--good) }
.track i, footer i { height: 1.52em; width: .17em; border-radius: .12em; display: inline-block; background: var(--ink) }
.track i { position: absolute; top: 50%; translate: -50% -50%; transition: left .5s var(--glide); box-shadow: 0 0 0 .05em var(--panel) }
strong { font-weight: 660; text-align: right; font-variant-numeric: tabular-nums }
footer { display: flex; align-items: center; gap: .54em; padding-top: .7em; border-top: 1px solid var(--hairline) }
footer i { height: .97em }
@container (width < 30em) {
  .w-col.measures { gap: .43em }
  .target-row { font-size: .9em; grid-template-columns: 3.4em minmax(0,1fr) 5.1em; gap: .5em; padding-block: .28em }
  footer { padding-top: .43em }
}
</style>
