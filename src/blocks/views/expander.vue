<script setup lang="ts">
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const selected = ref(Math.min(block.panels.length,+block.props.active)-1)
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" />
    <div class="folds">
      <div v-for="(panel,i) in block.panels" :key="i" class="fold" :class="{ open: selected===i }">
        <button type="button" :aria-expanded="selected===i" @click="selected=i"><span>{{ String(i+1).padStart(2,'0') }}</span>{{ panel.title }}</button>
        <div v-if="selected===i" class="w-col w-fade"><slot name="panel" :panel="panel" /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.folds { display: flex; gap: .65em; min-height: 15em }
.fold { display: flex; min-width: 0; overflow: hidden; border: 1px solid var(--rule); background: var(--panel); flex: 0 0 3.5em; transition: flex-grow .42s ease; border-radius: var(--tile-radius) }
.fold.open { flex-grow: 1 }
.fold button { display: flex; align-items: center; gap: 1em; padding: 1.2em 1em; flex: 0 0 3.5em; writing-mode: vertical-rl; font-weight: 600 }
.fold button span { font: .88em var(--mono); color: var(--strong) }
.fold button:hover, .open button { color: var(--strong) }
.fold .w-col { flex: 1; justify-content: center; padding: .55em .55em .55em 0 }
.fold :deep(.md-node:only-child) { flex: 1 }
@container (width < 27em) {
  .folds,.fold { flex-direction: column }
  .fold { flex-basis: auto }
  .fold button { writing-mode: horizontal-tb; padding: .7em 1em; flex-basis: auto }
  .fold .w-col { padding: 0 .55em .55em }
}
.fold { transition: flex-grow .55s var(--glide), border-color .28s, background-color .28s }
.fold.open { border-color: var(--wash-edge); background-color: var(--muted-panel); box-shadow: var(--elevation) }
.fold button span { padding: .46em .28em; border-radius: 2em; background: var(--faint); transition: background-color .32s, color .32s }
.open button span { background: var(--accent); color: var(--accent-ink) }
.fold .w-col { animation-delay: .12s }
@container (width < 27em) { .fold button span { padding: .2em .52em } }
</style>
