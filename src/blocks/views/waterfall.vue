<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { pointsOf } from '../data'
import { fmt } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
import { waterfall } from '../geometry'
const bars = waterfall(pointsOf(block))
const maximum = Math.max(1,...bars.map(b=>b.end))
const minimum = Math.min(0,...bars.map(b=>b.end))
const offset = (n: number) => (n-minimum)/(maximum-minimum)*100
const selected = ref(bars.length-1)
const current = computed(() => bars[selected.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><output v-shift:value="selected" class="w-note">{{ current.label }}后 · {{ fmt(current.end) }} {{ block.props.unit }}</output></WidgetHead>
    <div class="falls" :style="{ '--zero': offset(0)+'%' }">
      <button v-for="(bar,i) in bars" :style="{ '--delay': Math.min(i*80,560)+'ms' }" :key="i" type="button" :aria-pressed="selected===i"
        @click="selected=i" @focus="selected=i" @pointerenter="selected=i">
        <strong>{{ bar.value>0 && !bar.total ? '+' : '' }}{{ fmt(bar.value) }}</strong>
        <span>
          <i v-if="i < bars.length-1" :style="{bottom:offset(bar.end)+'%'}" />
          <b :style="{ bottom:offset(Math.min(bar.start,bar.end))+'%',height:Math.abs(bar.value)/(maximum-minimum)*100+'%',
            background:bar.total ? 'var(--accent)' : bar.value<0 ? 'var(--bad)' : 'var(--good)' }" />
        </span>
        <small>{{ bar.label }}</small>
      </button>
    </div>
  </section>
</template>

<style scoped>
.falls { display: flex; align-items: stretch; margin-top: .7em }
.falls button { flex: 1; display: grid; grid-template-rows: auto 11em minmax(2em,auto); gap: .95em; text-align: center; min-width: 0; align-items: start }
span { display: block; height: 100%; position: relative; background: linear-gradient(to top, transparent var(--zero),var(--rule) var(--zero) calc(var(--zero) + 1px), transparent calc(var(--zero) + 1px)); border-block: 1px solid var(--rule) }
b { display: block; position: absolute; left: 19%; width: 62%; min-height: 2px; border-radius: .22em; opacity: .65; transition: opacity .2s; transform-origin: bottom; animation: rise .58s ease-out }
i { position: absolute; width: 39%; left: 81%; border-bottom: 1px dashed var(--sub); opacity: .52 }
small { color: var(--sub); font-size: .9em }
[aria-pressed=true] b { opacity: 1 }
[aria-pressed=true] small { color: var(--strong); font-weight: 660 }
@keyframes rise { from { transform: scaleY(0) } }
.falls b { box-shadow: inset 0 .06em #fff3; animation-delay: var(--delay); animation-fill-mode: backwards }
.falls button[aria-pressed=true] { background: linear-gradient(transparent,var(--faint),transparent) }
.falls button[aria-pressed=true] strong { color: var(--strong); animation: stage-tick .32s var(--glide) }
.falls button i { transform-origin: left; animation: stage-scan .34s var(--delay) backwards }
</style>
