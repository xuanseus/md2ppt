<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const groups: { title: string; notes: string[] }[] = []
for (const line of bodyOf(block).split('\n').filter(v => v.trim())) {
  const label = line.trim().replace(/^(?:[-*+]|\d+\.)\s+/, '')
  if (/^\s/.test(line) && groups.length) groups[groups.length-1].notes.push(label)
  else groups.push({ title: label, notes: [] })
}
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" />
    <div data-stagger class="w-col">
      <details v-for="(group,i) in groups" :key="i"
        :open="block.props.open==='all' || (block.props.open==='first' && !i)">
        <summary><span class="w-mono">{{ String(i+1).padStart(2,'0') }}</span>{{ group.title }}<ChevronDown v-if="group.notes.length" /></summary>
        <ul class="w-list">
          <li v-for="(text,j) in group.notes" :key="j" class="w-note"><MarkdownText inline :text="text" /></li>
        </ul>
      </details>
    </div>
  </section>
</template>

<style scoped>
summary { display: flex; align-items: center; cursor: pointer; font-weight: 600; gap: .9em; list-style: none }
summary svg { margin-left: auto; transition: transform .25s }
details:not([open]) svg { transform: rotate(-90deg) }
summary span { color: var(--strong) !important }
.w-list { border-left: .12em solid var(--rule); padding-left: 1.3em; margin: .65em 0 .12em .55em; animation: appear-up .2s both }
details { background: var(--faint); border-radius: min(var(--control-round),.78em); padding: .58em 1em; transition: background-color .3s }
details[open] { background: var(--wash) }
summary span { min-width: 1.56em }
summary svg { transition-timing-function: var(--glide) }
details[open] .w-list { border-left-color: var(--wash-edge); margin-top: .7em }
</style>
