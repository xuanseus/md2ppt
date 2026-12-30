<script setup lang="ts">
import { useLinkedIndex } from '../../engine/runtime'
import { computed, ref } from 'vue'
import { ArrowDown, ArrowUp, ArrowDownUp } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
import { tableOf } from '../data'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { header, rows, align } = tableOf(block)
const column = ref(-1)
const ascending = ref(true)
const selected = useLinkedIndex(block, rows.map(row => row.cells[0]), -1)
const collator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' })
const view = computed(() => {
  if (column.value < 0) return rows
  return [...rows].sort((l,r) => {
    const a = l.cells[column.value]
    const b = r.cells[column.value]
    const num = (s: string) => s.trim() ? Number(s.replace(/,/g, '').replace(/%$/, '')) : NaN
    const delta = num(a) - num(b)
    return (ascending.value ? 1 : -1) * (Number.isFinite(delta) ? delta : collator.compare(a,b))
  })
})
function sort(i: number) {
  if (column.value === i && !ascending.value) { column.value = -1; return }
  ascending.value = column.value !== i
  column.value = i
}
const toggle = (id: number) => { selected.value = selected.value === id ? -1 : id }
</script>
<template>
  <section class="md-tile data-table" :class="{ compact: block.props.density === 'compact' }">
    <h2 v-if="block.props.title">{{ block.props.title }}</h2>
    <table v-if="header.length && rows.length" :aria-label="block.props.title || '交互表格'">
      <thead>
        <tr>
          <th v-for="(label,i) in header" :key="i" scope="col" :class="align[i]"
            :aria-sort="column!==i ? 'none' : ascending ? 'ascending' : 'descending'">
            <button type="button" @click="sort(i)">
              {{ label }}<component :is="column!==i ? ArrowDownUp : ascending ? ArrowUp : ArrowDown" />
            </button>
          </th>
        </tr>
      </thead>
      <TransitionGroup tag="tbody" name="sort" data-stagger>
        <tr v-for="row in view" :key="row.id" :class="{ selected: selected===row.id }" @click.stop="toggle(row.id)">
          <td v-for="(cell,i) in row.cells" :key="i" :class="align[i]">
            <button v-if="!i" type="button" :aria-pressed="selected===row.id" @click.stop="toggle(row.id)">{{ cell }}</button>
            <MarkdownText v-else inline :text="cell" />
          </td>
        </tr>
      </TransitionGroup>
    </table>
    <p v-else class="md-fallback">请粘贴包含表头和数据行的 Markdown 表格</p>
  </section>
</template>
<style scoped>
table { width: 100%; border-collapse: collapse; table-layout: fixed; text-align: left; font-variant-numeric: tabular-nums }
th,td { padding: .83em .65em; border-bottom: 1px solid var(--rule); transition: background-color .2s }
th { font-size: .89em; color: var(--sub) }
button { display: inline-flex; gap: .38em; font: inherit; text-align: inherit; align-items: center; max-width: 100%; overflow-wrap: anywhere }
th:not([aria-sort=none]), button:hover, button[aria-pressed=true] { color: var(--strong) }
th button svg.lucide { width: 1em; height: 1em; margin-top: .08em }
.compact :is(th,td) { padding-block: .48em }
tbody tr { cursor: pointer }
tbody tr:hover td { background-color: var(--faint) }
tbody tr.selected td { background-color: color-mix(in srgb,var(--accent) 14%, transparent) }
tbody tr:last-child td { border-bottom: 0 }
.right { text-align: end }
.center { text-align: center }
.sort-move { transition: transform .32s cubic-bezier(.2,.74,.2,1) }
@container (width < 26em) {
  table { font-size: .84em }
  th,td { padding-inline: .3em }
}
th { background: var(--faint); padding-block: .72em; border-bottom-color: var(--hairline); font-weight: 610 }
th:first-child { border-start-start-radius: .72em }
th:last-child { border-start-end-radius: .72em }
th:not([aria-sort=none]) { background-color: var(--wash) }
th:not([aria-sort=none]) svg { animation: stage-tick .32s var(--glide) backwards }
tbody tr:nth-child(even):not(.selected):not(:hover) td { background: color-mix(in srgb,var(--faint) 48%,transparent) }
tbody tr.selected td:first-child { box-shadow: inset .18em 0 var(--accent) }
tbody tr.selected td { background-color: var(--wash) }
td:first-child { font-weight: 615 }
.sort-move { transition: transform .44s var(--glide) }
</style>
