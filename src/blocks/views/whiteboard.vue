<script setup lang="ts">
import { ref } from 'vue'
import { Undo2, Redo2, Eraser } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const colors = ['var(--ink)','var(--accent)','#4bb1a2','#837bde']
const selected = ref(1)
type Stroke = { color: string; points: string }
const lines = ref<Stroke[]>([])
const redo = ref<Stroke[]>([])
function undoStroke() {
  const line = lines.value.pop()
  if (line) redo.value.push(line)
}
function restoreStroke() {
  const line = redo.value.pop()
  if (line) lines.value.push(line)
}
const drawing = ref<number>()
const start = (event: PointerEvent) => {
  const el = event.currentTarget as SVGElement
  if (drawing.value!==undefined || event.button!==0) return
  drawing.value=event.pointerId
  el.setPointerCapture(event.pointerId)
  redo.value = []
  lines.value.push({color:colors[selected.value],points:''})
  draw(event)
}
function draw(event: PointerEvent) {
  if (drawing.value!==event.pointerId) return
  const rect = (event.currentTarget as SVGElement).getBoundingClientRect()
  const row = lines.value.at(-1)
  if (!row) return
  const point = Math.round((event.clientX-rect.left)*800/rect.width)+','+Math.round((event.clientY-rect.top)*360/rect.height)
  row.points += row.points ? ' '+point : point+' '+point
}
</script>

<template>
  <section class="md-tile board">
    <WidgetHead :title="block.props.title">
      <div class="w-line palette">
        <button v-for="(c,i) in colors" :key="i" type="button" :aria-label="'画笔 '+(i+1)" :aria-pressed="i===selected"
          :style="{background:c}" @click="selected=i" />
        <button type="button" aria-label="撤销笔画" :disabled="!lines.length" @click="undoStroke"><Undo2 /></button>
        <button type="button" aria-label="重做笔画" :disabled="!redo.length" @click="restoreStroke"><Redo2 /></button>
        <button type="button" aria-label="清空画板" :disabled="!lines.length" @click="lines=[];redo=[]"><Eraser /></button>
      </div>
    </WidgetHead>
    <div class="paper">
      <span v-if="!lines.length" class="w-note">{{ bodyOf(block) }}</span>
      <svg viewBox="0 0 800 360" aria-label="用鼠标或触控笔绘制" data-interactive
        @pointerdown="start" @pointermove="draw" @lostpointercapture="drawing=undefined" @click.stop>
        <polyline v-for="(line,i) in lines" :key="i" :points="line.points" :stroke="line.color" fill="none"
          stroke-linejoin="round" stroke-linecap="round" :stroke-width="block.props.size" />
      </svg>
    </div>
  </section>
</template>

<style scoped>
.board { padding: 1.2em }
.palette button { display: inline-grid; place-items: center; width: 1.36em; height: 1.36em; border-radius: 50% }
.palette button[aria-pressed=true] { outline: .1em solid var(--ink); outline-offset: .16em }
button:disabled { opacity: .4 }
.paper { position: relative; display: grid; place-items: center; background: radial-gradient(var(--rule) .065em,transparent .07em) 0 0 / 1.1em 1.1em, var(--paper); border-radius: .65em }
.paper span { position: absolute; max-width: 85%; pointer-events: none; text-align: center }
.paper svg { width: 100%; display: block; touch-action: none; cursor: crosshair; user-select: none; position: relative; border-radius: .65em }
.board .palette { padding: .56em .82em; border: 1px solid var(--hairline); border-radius: var(--control-round); background: linear-gradient(155deg,var(--shine),transparent 60%),var(--faint); box-shadow: var(--elevation) }
.palette button { box-shadow: inset 0 1px var(--shine); transition: scale .24s var(--spring) }
.palette button:not([aria-pressed]) { box-shadow: none }
.palette button:enabled:hover { scale: 1.15 }
.palette button[aria-pressed=true] { animation: stage-tick .29s var(--glide) }
.paper { box-shadow: inset 0 0 0 1px var(--hairline); background-size: 1.18em 1.18em }
.paper span { font-size: 1.12em; max-width: 75%; text-wrap: balance }
</style>
