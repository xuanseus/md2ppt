<script setup lang="ts">
import { useLinkedIndex } from '../../engine/runtime'
import { vShift } from '../../engine/feedback'
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { pointsOf } from '../data'
import { fmt, hue, percent } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
import { treemap } from '../geometry'
const boxes = treemap(pointsOf(block))
const total = boxes.reduce((s,d) => s + d.value,0)
const selected = useLinkedIndex(block, boxes.map(row => row.label))
const item = computed(() => boxes[selected.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><output v-if="item" v-shift:value="selected">{{ item.label }} · {{ fmt(item.value) }} {{ block.props.unit }} · {{ percent(item.value,total) }}</output></WidgetHead>
    <div v-if="boxes.length" class="area" data-stagger>
      <button v-for="(box,i) in boxes" :key="i" type="button"
        :style="{left:box.x+'%',top:box.y+'%',width:box.w+'%',height:box.h+'%','--fill':hue(i),'--delay': Math.min(i*55,540)+'ms'}"
        :aria-label="box.label+' '+box.value" :aria-pressed="selected===i"
        @focus="selected=i" @pointerenter="selected=i" @click="selected=i">
        <span><b v-if="box.w>=14 && box.h>=13">{{ box.label }}</b><small v-if="box.w>21 && box.h>26">{{ percent(box.value,total) }}</small></span>
      </button>
    </div>
    <p v-else class="md-fallback">请提供大于零的数据</p>
  </section>
</template>

<style scoped>
.area { position: relative; height: min(48cqw,15em) }
button { position: absolute; padding: .15em }
span { background: color-mix(in srgb,var(--fill) 26%,var(--panel)); border: .1em solid transparent; border-radius: .52em; display: flex; align-items: center; justify-content: center; flex-direction: column; width: 100%; height: 100%; overflow: hidden; transition: background-color .2s }
[aria-pressed=true] span { background: color-mix(in srgb,var(--fill) 46%,var(--panel)); border-color: var(--fill) }
output { color: var(--sub); font-size: .87em }
b { font-size: min(3.1cqw,1.12em) }
small { color: var(--ink); margin-top: .32em; font-size: .82em }
button span { background: color-mix(in srgb,var(--fill) 19%,var(--panel)); gap: .32em; border-radius: .68em; transition: background-color .26s, scale .35s var(--spring); animation: w-pop .48s var(--delay) var(--glide) backwards }
button[aria-pressed=true] span { scale: .968; box-shadow: inset 0 0 0 .12em var(--fill); background: color-mix(in srgb,var(--fill) 36%,var(--panel)) }
button[aria-pressed=true] b { animation: stage-tick .34s var(--glide) }
</style>
