<script setup lang="ts">
import { ref } from 'vue'
import { GripVertical } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { bounded } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const ratio = ref(+block.props.ratio)
const dragging = ref(false)
function drag(e: PointerEvent) {
  if (!dragging.value) return
  const bounds = (e.currentTarget as HTMLElement).parentElement!.getBoundingClientRect()
  ratio.value = Math.round(bounded((e.clientX-bounds.left)/bounds.width*100,25,75))
}
function start(e: PointerEvent) {
  dragging.value = true
  const bar = e.currentTarget as HTMLElement
  bar.setPointerCapture(e.pointerId)
}
</script>

<template>
  <div v-if="block.panels.length >= 2" class="resizable" :style="{ '--left': ratio+'%' }">
    <div class="w-col"><h3>{{ block.panels[0].title }}</h3><slot name="panel" :panel="block.panels[0]" /></div>
    <div class="divider" role="slider" aria-label="调整分栏" tabindex="0" aria-valuemin="25" aria-valuemax="75" :aria-valuenow="ratio"
      @pointerdown="start" @pointermove="drag" @lostpointercapture="dragging=false"
      @keydown.left.down.prevent="ratio=Math.max(25,ratio-1)" @keydown.right.up.prevent="ratio=Math.min(75,ratio+1)"
      @keydown.home.prevent="ratio=25" @keydown.end.prevent="ratio=75" @dblclick="ratio=50"><GripVertical /></div>
    <div class="w-col"><template v-for="(panel,i) in block.panels.slice(1)" :key="i">
      <h3>{{ panel.title }}</h3><slot name="panel" :panel="panel" />
    </template></div>
  </div>
  <p v-else class="md-fallback">用两个 #### 标题分隔左右栏</p>
</template>

<style scoped>
.resizable { display: grid; grid-template-columns: minmax(0,calc(var(--left) - 1.5em)) 3em minmax(0,1fr); align-items: stretch; min-height: 15em }
.w-col { justify-content: center }
.w-col h3 { color: var(--strong); font-size: 1.14em }
.divider { align-self: stretch; display: grid; place-items: center; cursor: col-resize; touch-action: none; position: relative; user-select: none }
.divider::before { content: ''; position: absolute; inset: 0 calc(50% - 1px); background: var(--rule); border-radius: 1em }
.divider svg.lucide { position: relative; width: 1.7em; height: 2.8em; border-radius: .65em; background: var(--panel); border: 1px solid var(--rule) }
.divider:hover svg,.divider:focus-visible svg { color: var(--strong); border-color: var(--strong) }
@container (width < 27em) {
  .resizable { grid-template-columns: 1fr; gap: 1em }
  .divider { display: none }
}
.divider::before { background: linear-gradient(transparent, var(--hairline) 12% 88%, transparent) }
.divider svg.lucide { border-radius: 1em; background: linear-gradient(140deg,var(--shine),transparent), var(--panel); box-shadow: var(--elevation); transition: color .2s, scale .27s var(--spring) }
.divider:active svg { scale: 1.12; color: var(--accent-ink); background: var(--accent) }
.resizable > .w-col { padding: .8em 1em; border-radius: var(--tile-radius); background: var(--faint) }
.w-col h3 { padding-bottom: .58em; border-bottom: 1px solid var(--hairline) }
/* Keep the panel headings aligned while the two columns resize. */
.resizable:has(.md-tile, [data-block=image-compare]) > .w-col { justify-content: flex-start }
.resizable > .w-col > :deep(.md-node:only-of-type) { flex-grow: 1; align-content: center }
.resizable > .w-col > :deep(.md-text) { font-size: 1.12em; line-height: 1.6; text-wrap: balance }
</style>
