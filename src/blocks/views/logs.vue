<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { vTravel } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block)
const levels = ['全部',...new Set(rows.map(r=>r[1]).filter(Boolean))]
const selected = ref('全部')
const search = ref('')
const filtered = computed(() => rows.filter(r => (selected.value==='全部' || r[1]===selected.value)
  && r.join(' ').toLowerCase().includes(search.value.trim().toLowerCase())))
</script>

<template>
  <section class="md-tile log">
    <WidgetHead :title="block.props.title"><small>{{ filtered.length }} / {{ rows.length }}</small></WidgetHead>
    <div class="w-row">
      <div class="w-switch" v-travel="selected">
        <button v-for="level in levels" :key="level" type="button" :aria-pressed="selected===level" @click="selected=level"><i v-if="selected===level" class="selection-lens" data-travel="lens" aria-hidden="true" />{{ level }}</button>
      </div>
      <input v-model="search" type="search" class="w-value" placeholder="查找日志" aria-label="查找日志">
    </div>
    <div class="w-code" v-shift:panel="selected">
      <div v-for="([at,level,text],i) in filtered" :key="i" class="line">
        <time>{{ at }}</time><b :data-level="level">{{ level }}</b><span>{{ text }}</span>
      </div>
      <p v-if="!filtered.length">没有匹配的日志</p>
    </div>
  </section>
</template>

<style scoped>
input { width: 12em; max-width: 100%; font-size: .86em }
.w-code { min-height: 12em; display: flex; flex-direction: column; gap: .36em; font-size: .83em }
.line { display: grid; grid-template-columns: 5.3em 3.7em minmax(0,1fr); gap: .86em }
time { color: #adb6c5 }
b { color: #86c6ff }
b[data-level=WARN] { color: #ffcd69 }
b[data-level=ERROR] { color: #ff887e }
.log .w-value { border-radius: var(--control-round); padding-inline: 1.1em }
.log .w-code { gap: .24em; padding: .96em; border: 1px solid #ffffff15 }
.line { padding: .28em .42em; align-items: baseline; grid-template-columns: 5.3em 4.4em minmax(0,1fr); border-radius: .46em }
.line:nth-child(even) { background: #ffffff06 }
.line b { font-size: .85em; padding: .06em .38em; border-radius: .46em; text-align: center; background: color-mix(in srgb,currentColor 13%,transparent) }
.line:has(b[data-level=ERROR]) { background: #ff888011 }
</style>
