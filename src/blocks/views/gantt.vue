<script setup lang="ts">
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, bounded, hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const selected = ref(0)
const periods = +block.props.periods
const jobs = rowsOf(block).map(([title,from,len,owner]) => {
  const start = bounded(Math.round(+from),1,periods)
  const end = bounded(start+Math.round(+len)-1,start,periods)
  return { title, start, end, owner }
})
const task = computed(() => jobs[selected.value])
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div class="gantt" :style="{ '--periods': periods }">
      <div class="calendar"><span></span><small v-for="p in periods" :key="p">{{ periods>12 ? '' : block.props.unit }}{{ p }}</small></div>
      <div class="rows" data-stagger>
        <button v-for="(job,i) in jobs" :key="i" :aria-pressed="selected===i" type="button" @click="selected=i" @focus="selected=i">
          <span>{{ job.title }}</span>
          <b :style="{ gridColumn: (job.start+1)+' / '+(job.end+2), background:hue(i), animationDelay:Math.min(i*76,560)+'ms' }" />
        </button>
      </div>
    </div>
    <footer v-if="task" class="w-row w-panel w-note w-fade" :key="selected">
      <strong>{{ task.title }} · {{ task.owner }}</strong><span>{{ block.props.unit }}{{ task.start }} – {{ block.props.unit }}{{ task.end }}</span>
    </footer>
  </section>
</template>

<style scoped>
.calendar, button { display: grid; width: 100%; align-items: center; grid-template-columns: var(--names) repeat(var(--periods),minmax(0,1fr)) }
.calendar { padding: .35em 0 .68em; color: var(--sub); text-align: center; font: min(.86em,2.7cqw) var(--mono) }
.gantt { --names: 17% }
.rows { background: repeating-linear-gradient(to right, var(--rule) 0 1px,transparent 1px calc(100% / var(--periods))) right/83% 100% no-repeat }
button { padding-block: .6em; text-align: left; border-top: 1px solid var(--rule); font-size: .92em }
button span { padding-right: .5em }
button b { display: block; border-radius: .32em; height: 1.3em; opacity: .5; margin-inline: .14em; transform-origin: left; animation: w-grow .6s ease-out both; transition: opacity .2s }
button:is([aria-pressed=true],:hover) b { opacity: 1 }
[aria-pressed=true] { background: var(--faint); font-weight: 600 }
.rows button { border-radius: .56em; transition: background-color .22s }
.rows [aria-pressed=true] { background: var(--wash); color: var(--strong) }
.rows button b { border-radius: .66em; box-shadow: inset 0 1px #fff6; transition: opacity .28s, scale .29s var(--spring) }
.rows button[aria-pressed=true] b { scale: 1 1.12 }
.gantt .calendar { color: var(--sub) }
footer.w-panel { background: var(--muted-panel); border: 1px solid var(--hairline) }
</style>
