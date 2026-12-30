<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, bounded, parseNumbers, tagList } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const cells = rowsOf(block).map(([label,s]) => ({label, data:parseNumbers(s)}))
const labels = tagList(block.props.columns)
const cols = Math.max(...cells.map(c=>c.data.length),1)
const peak = Math.max(1,...cells.flatMap(c=>c.data))
const active = ref([0,0])
const cell = computed(() => cells[active.value[0]])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div class="heat" :style="{ '--n':cols }">
      <div class="axis"><span></span><small :class="{ on:n-1===active[1] }" v-for="n in cols" :key="n">{{ labels[n-1] || n }}</small></div>
      <div v-for="(row,i) in cells" :key="i" class="band">
        <span :class="{ on:i===active[0] }">{{ row.label }}</span>
        <button v-for="(v,j) in row.data" :key="j" type="button"
          :style="{ '--power':bounded(v/peak*100,4,100)+'%', '--delay': Math.min((i+j)*32,560)+'ms' }"
          :aria-label="row.label+' '+(labels[j] || j+1)+' '+v" :aria-pressed="i===active[0] && j===active[1]"
          @pointerenter="active=[i,j]" @focus="active=[i,j]" @click="active=[i,j]" />
      </div>
    </div>
    <footer v-if="cell" class="w-row">
      <output v-shift:value="active.join()">{{ cell.label }} · {{ labels[active[1]] || active[1]+1 }}　<strong>{{ cell.data[active[1]] }} {{ block.props.unit }}</strong></output>
      <div class="w-line w-note">少<i />多</div>
    </footer>
  </section>
</template>

<style scoped>
.heat { display: grid; gap: .42em }
.heat > div { display: grid; grid-template-columns: 4em repeat(var(--n),minmax(0,1fr)); gap: .42em; align-items: center }
small,span { color: var(--sub); font-size: .86em }
small { text-align: center }
button { width: 100%; height: min(6cqw,2.3em); background: color-mix(in srgb, var(--accent) var(--power),var(--faint)); border-radius: .37em; transition: scale .16s; animation: w-pop .42s both }
button:hover { scale: 1.07 }
button[aria-pressed=true] { outline: .13em solid var(--ink); outline-offset: .08em }
footer { padding-top: .4em; font-size: .91em }
footer strong { color: var(--strong) }
footer i { height: .68em; width: 6em; border-radius: .2em; background: linear-gradient(to right,var(--faint),var(--accent)) }
.on { color: var(--strong); font-weight: 680 }
.band button { animation-delay: var(--delay); box-shadow: inset 0 1px var(--shine) }
.band button[aria-pressed=true] { box-shadow: inset 0 0 0 .1em var(--panel); scale: 1.045 }
footer { padding-top: .8em; border-top: 1px solid var(--hairline) }
</style>
