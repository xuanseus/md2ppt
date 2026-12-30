<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, sortedNumbers } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
import { quartile } from '../geometry'
const rows = rowsOf(block).map(([label,list]) => {
  const sorted = sortedNumbers(list)
  const stats = [0,.25,.5,.75,1].map(p=>quartile(sorted,p))
  return { label, stats }
})
const high = Math.max(1,...rows.map(r=>r.stats[4]))
const low = Math.min(0,...rows.map(r=>r.stats[0]))
const pos = (n:number) => (n-low)/(high-low)*100
const selected = ref(0)
const labels = ['最小值','下四分位','中位数','上四分位','最大值']
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>{{ block.props.unit }}</small></WidgetHead>
    <div class="w-col" data-stagger>
      <button v-for="(r,i) in rows" :key="i" type="button" :aria-pressed="i===selected" @click="selected=i" @focus="selected=i" @pointerenter="selected=i">
        <strong>{{ r.label }}</strong>
        <span>
          <i :style="{left:pos(r.stats[0])+'%',right:100-pos(r.stats[4])+'%'}" />
          <b :style="{left:pos(r.stats[1])+'%',right:100-pos(r.stats[3])+'%'}" />
          <em :style="{left:pos(r.stats[2])+'%'}" />
        </span>
      </button>
    </div>
    <footer v-if="rows[selected]" class="w-row w-panel" v-shift:value="selected">
      <div v-for="(v,i) in rows[selected].stats" :key="i"><small>{{ labels[i] }}</small><b>{{ fmt(v) }}</b></div>
    </footer>
  </section>
</template>

<style scoped>
button { display: flex; align-items: center; gap: 1em; padding: .6em; border-radius: .56em; transition: background-color .2s }
[aria-pressed=true] { background: var(--faint); color: var(--strong) }
button strong { min-width: 5em; text-align: left }
button span { flex: 1; height: 2em; position: relative; margin-right: .52em }
button i,button b,button em { display: block; position: absolute; top: 50%; translate: 0 -50% }
button i { border-inline: 2px solid var(--sub); height: 1.3em }
button i::after { content: ''; position: absolute; inset: 50% 0 auto; border-top: 1px solid var(--sub) }
button b { height: 2em; min-width: .14em; background: color-mix(in srgb,var(--accent) 70%,var(--panel)); border-radius: .25em; animation: w-grow .58s ease }
button em { width: .17em; height: 2em; background: var(--accent-ink) }
footer div { display: grid; gap: .2em; text-align: center }
footer small { color: var(--sub) }
footer b { font-size: 1.16em }
button { border-radius: .68em; transition: color .24s, background-color .24s }
button b { transform-origin: left; transition: background-color .3s }
button[aria-pressed=true] { background: var(--wash); color: var(--strong) }
button[aria-pressed=true] b { background: var(--accent) }
footer.w-panel { padding: .82em 1em; gap: .65em }
footer b { font-weight: 690; font-size: 1.22em }
</style>
