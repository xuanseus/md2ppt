<script setup lang="ts">
import { useLinkedIndex } from '../../engine/runtime'
import { vShift } from '../../engine/feedback'
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, num } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const coords = rowsOf(block).map(([label,x,y]) => ({label,x:num(x),y:num(y)}))
const active = useLinkedIndex(block, coords.map(row => row.label))
const current = computed(() => coords[active.value])
const x0 = Math.min(0,...coords.map(p=>p.x)), x1 = Math.max(1,...coords.map(p=>p.x))
const y0 = Math.min(0,...coords.map(p=>p.y)), y1 = Math.max(1,...coords.map(p=>p.y))
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <output v-if="current" v-shift:value="active" class="w-note">{{ current.label }} · {{ current.x }} / {{ current.y }}</output>
    </WidgetHead>
    <div class="scatter">
      <small class="ylabel">{{ block.props.y }}</small>
      <div class="plot">
        <div v-if="current" class="guides" aria-hidden="true"
          :style="{ width:(current.x-x0)*100/(x1-x0)+'%',height:(current.y-y0)*100/(y1-y0)+'%' }" />
        <template v-for="n in 5" :key="n">
          <span class="xtick" :style="{ left:(n-1)*25+'%' }">{{ fmt(x0+(x1-x0)*(n-1)/4,1) }}</span>
          <span class="ytick" :style="{ bottom:(n-1)*25+'%' }">{{ fmt(y0+(y1-y0)*(n-1)/4,1) }}</span>
        </template>
        <button v-for="(point,i) in coords" :key="i" type="button" :aria-pressed="active===i"
          :aria-label="point.label+' '+point.x+' / '+point.y"
          :style="{ left:(point.x-x0)*100/(x1-x0)+'%', bottom:(point.y-y0)*100/(y1-y0)+'%', '--i':i }"
          @focus="active=i" @click="active=i" @pointerenter="active=i"><i /></button>
      </div>
      <small class="xlabel">{{ block.props.x }}</small>
    </div>
  </section>
</template>

<style scoped>
.scatter { position: relative; padding: 1.45em 1.4em 3.6em 4em }
.scatter small { font-size: .8em; color: var(--sub); position: absolute; white-space: nowrap }
.xlabel { bottom: 0; left: 50%; translate: -50% 0 }
.ylabel { left: .6em; top: 45%; transform: translate(-50%,-50%) rotate(-90deg) }
.plot { position: relative; height: min(33cqw,13em); border: 1px solid var(--rule);
  background: linear-gradient(to bottom,var(--rule) 1px,transparent 1px),linear-gradient(to right,var(--rule) 1px,transparent 1px); background-size: 25% 25% }
.plot span { color: var(--sub); position: absolute; white-space: nowrap; font: .76em var(--mono) }
.xtick { top: 100%; translate: -50% .65em }
.ytick { right: 100%; translate: -.65em 50% }
button { position: absolute; translate: -50% 50%; width: 1.65em; aspect-ratio: 1; display: grid; place-items: center }
i { width: .8em; height: .8em; border-radius: 50%; background: var(--accent); opacity: .72; animation: w-pop .32s calc(var(--i)*36ms) backwards; transition: scale .2s, box-shadow .2s }
button[aria-pressed=true] i { opacity: 1; scale: 1.24; box-shadow: 0 0 0 .34em color-mix(in srgb,var(--accent) 26%,transparent) }
.guides { position: absolute; bottom: 0; left: 0; pointer-events: none; border-top: 1px dashed var(--signal); border-right: 1px dashed var(--signal); background: linear-gradient(210deg,var(--wash),transparent 62%); transition: width .35s var(--glide), height .35s var(--glide) }
output { color: var(--strong); font-weight: 610 }
button[aria-pressed=true] i { outline: .09em solid var(--panel); opacity: 1 }
</style>
