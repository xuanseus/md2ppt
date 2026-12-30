<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { year, month } = block.props
const first = (new Date(Date.UTC(+year,+month-1,1)).getUTCDay()+6)%7
const days = new Date(Date.UTC(+year,+month,0)).getUTCDate()
const entries = new Map<number,string[]>()
for (const [date,...info] of rowsOf(block)) {
  const n = Number(date)
  if (!Number.isInteger(n) || n<1 || n>days || !info.length) continue
  entries.set(n,[...(entries.get(n) ?? []),info.join(' · ')])
}
const active = ref(entries.size?Math.min(...entries.keys()):1)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>{{ year }} 年 {{ month }} 月</small></WidgetHead>
    <div class="month">
      <div class="days" role="group" aria-label="按日查看">
        <span v-for="day in '一二三四五六日'" :key="day">{{ day }}</span>
        <button v-for="day in days" :key="day" type="button" :style="day===1?{gridColumnStart:first+1}:{}" :class="{ event:entries.has(day) }"
          :aria-label="day+' 日，'+(entries.get(day)?.length||0)+' 项活动'" :aria-pressed="active===day" @click="active=day">{{ day }}</button>
      </div>
      <aside class="w-panel w-col" v-shift:value="active" aria-live="polite">
        <span class="w-mono">{{ year }} / {{ month.padStart(2,'0') }}</span>
        <b class="w-figure">{{ active }}<small class="w-unit">日</small></b>
        <p class="w-note" v-if="!entries.has(active)">当天无安排</p>
        <p class="entry" v-for="(item,i) in entries.get(active)" :key="i">{{ item }}</p>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.month { display: grid; grid-template-columns: minmax(0,1.55fr) minmax(0,1fr); gap: 1.65em }
.days { display: grid; grid-template-columns: repeat(7,1fr); gap: .28em; font-variant-numeric: tabular-nums }
.days span { text-align: center; color: var(--sub); padding-block: .35em; font-size: .84em }
button { min-height: 2.3em; border-radius: .62em; transition: background .2s }
button:hover { background: var(--faint) }
.event { font-weight: 720; color: var(--strong); background: color-mix(in srgb,var(--accent) 13%,transparent) }
[aria-pressed=true] { background: var(--accent); color: var(--accent-ink) }
.entry { padding-left: .75em; border-left: .2em solid var(--accent) }
@container (width < 30em) { .month { grid-template-columns: 1fr; gap: .8em } }
.days button { border-radius: .7em; transition: color .24s, background-color .24s, box-shadow .24s; position: relative }
.days button[aria-pressed=true] { box-shadow: inset 0 1px #fff6,0 .14em .4em var(--wash-edge); animation: stage-tick .3s var(--glide) }
.days span { font-weight: 580 }
.days .event:not([aria-pressed=true])::after { position: absolute; content: ''; width: .23em; height: .23em; background: var(--accent); border-radius: 50%; bottom: .15em; left: calc(50% - .115em) }
.month aside { border: 1px solid var(--hairline); background: var(--muted-panel) }
.month .entry { padding: .35em .64em; background: var(--wash); border-radius: .5em }
</style>
