<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import { ref } from 'vue'
import { MoveHorizontal } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { bounded } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const pos = ref(+block.props.position)
const zoom = +block.props.zoom
let start: number, initial: number
function grab(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  el.setPointerCapture(e.pointerId)
  start = e.clientX
  initial = pos.value
}
function drag(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  if (el.hasPointerCapture(e.pointerId)) {
    pos.value = Math.round(bounded(initial + (start-e.clientX)*100/el.getBoundingClientRect().width/(zoom-1)))
  }
}
</script>

<template>
  <figure class="w-col">
    <div class="scene" data-interactive @pointerdown="grab" @pointermove="drag">
      <img :src="imageUrl(block.props.image)" :alt="bodyOf(block)" :style="{width:zoom*100+'%',left:-pos*(zoom-1)+'%'}">
    </div>
    <div class="w-line"><MoveHorizontal /><input v-model.number="pos" type="range" v-rail min="0" max="100" class="w-range" aria-label="取景位置"><output>{{ pos }}%</output></div>
    <figcaption class="w-note">{{ bodyOf(block) }}</figcaption>
  </figure>
</template>

<style scoped>
.scene { position: relative; width: 100%; height: min(52cqw,55cqh); overflow: hidden; border-radius: var(--tile-radius); cursor: grab; touch-action: none }
.scene:active { cursor: grabbing }
img { display: block; position: absolute; top: 0; height: 100%; object-fit: cover; object-position: 50% 48%; pointer-events: none }
.w-line input { flex: 1 }
output { text-align: right; min-width: 3em; font-family: var(--mono); color: var(--strong) }
figcaption { text-align: center }
.scene { box-shadow: var(--elevation) }
.scene::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to right,#03132142,transparent 9% 91%,#03132142) }
.w-line { padding: .32em 1em; border: 1px solid var(--hairline); border-radius: var(--control-round); background: var(--panel); box-shadow: var(--panel-shadow) }
.w-line svg { color: var(--sub); transition: translate .3s var(--glide) }
.scene:active + .w-line svg { translate: .2em 0 }
</style>
