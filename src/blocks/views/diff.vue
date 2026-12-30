<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { computed, ref } from 'vue'
import { GitCompareArrows } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
import { codeOf } from '../data'
const { block } = defineProps<{ block: BlockNode }>()
const modes = { diff: '差异', before: '修改前', after: '修改后' }
const mode = ref(block.props.mode)
let left = 0, right = 0
const lines = codeOf(block).code.split('\n').map((raw,id) => {
  const plus = raw[0] === '+'
  const minus = raw[0] === '-'
  return {
    id, sign: plus ? '+' : minus ? '−' : '', content: plus || minus ? raw.slice(1) : raw,
    old: plus ? '' : ++left, next: minus ? '' : ++right,
  }
})
const view = computed(() => lines.filter(line =>
  mode.value === 'diff' || (mode.value === 'before' ? line.old : line.next),
))
</script>

<template>
  <section class="md-tile changes">
    <header><GitCompareArrows aria-hidden="true" /><b>{{ block.props.title || '代码变更' }}</b>
      <span class="totals" aria-label="修改行数">
        <b>+{{ lines.filter(line=>!line.old).length }}</b>
        <b>−{{ lines.filter(line=>!line.next).length }}</b>
      </span>
      <div role="group" v-travel="mode" aria-label="对比视图">
        <button v-for="(text,id) in modes" :key="id" type="button" :aria-pressed="id === mode" @click="mode=id">
          <span v-if="id===mode" data-travel="lens" class="selection-lens" aria-hidden="true" />{{ text }}
        </button>
      </div>
    </header>
    <pre :key="mode" :class="{ inline: mode === 'diff' }"><code v-for="line in view" :key="line.id"
      :class="{ added: !line.old, removed: !line.next }"><i v-if="mode!=='after'">{{ line.old }}</i><i v-if="mode!=='before'">{{ line.next }}</i><b v-if="mode==='diff'">{{ line.sign }}</b><span>{{ line.content || ' ' }}</span></code></pre>
  </section>
</template>
<style scoped>
.changes { padding: 0; gap: 0; overflow: hidden; background: #15171b; color: #edeff5; border-color: #34363b }
header { display: flex; align-items: center; flex-wrap: wrap; gap: .7em; font-size: .93em; padding: .92em 1.25em; border-bottom: 1px solid #ffffff1c }
header b { font-family: var(--mono); font-weight: 500 }
header div { margin-left: auto; display: flex; font-size: .84em; border-radius: .55em; background: #ffffff0b; padding: .2em }
button { line-height: 1.5; padding: .35em .75em; color: #c3c6cd; border-radius: .42em; transition: background .23s }
button[aria-pressed=true] { background: #ffffff1c; color: #fff }
pre { font: .89em/1.95 var(--mono); padding-block: 1.4em; white-space: pre-wrap; animation: appear-up .24s ease-out }
code { display:grid; grid-template-columns: 2em minmax(0,1fr); gap: .8em; padding-inline: .7em }
.inline code { grid-template-columns: 1.7em 1.7em 1em minmax(0,1fr) }
i { display: block; color: #a1a7b1; text-align: end; user-select: none; font-style: normal }
.inline .added { color: #baf1d6; background: #4cc48925 }
.inline .removed { color: #ffc1c5; background: #ee525e26 }
@container (width < 28em) { pre { font-size: .78em } .inline code { gap: .46em } }
header { background: #1d2025 }
header div { border: 1px solid #ffffff1c; border-radius: 2em }
header button { position: relative; isolation: isolate; border-radius: 2em }
header button[aria-pressed=true] { color: var(--accent-ink); background: none }
.totals { display: flex; gap: .6em; font: .85em var(--mono) }
.totals b:first-child { color: #82e8b2 }
.totals b:last-child { color: #ffa1a7 }
.inline .added { box-shadow: inset .16em 0 #61df9a }
.inline .removed { box-shadow: inset .16em 0 #ff787f }
.inline :is(.added,.removed) b { animation: stage-tick .25s var(--glide) }
</style>
