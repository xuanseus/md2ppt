<script setup lang="ts">
import { ref, computed } from 'vue'
import { RotateCcw, Check } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const cards = rowsOf(block)
const queue = ref(cards.map((_,i)=>i))
const shown = ref(false)
const active = computed(() => cards[queue.value[0]])
function grade(known: boolean) {
  const head = queue.value.shift()
  if (head!==undefined && !known) queue.value.push(head)
  shown.value = false
}
function reset() { queue.value=cards.map((_,i)=>i); shown.value=false }
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>已掌握 {{ cards.length-queue.length }} / {{ cards.length }}</small></WidgetHead>
    <template v-if="active">
      <button type="button" class="study" :aria-expanded="shown" @click="shown=!shown">
        <span class="w-mono">{{ shown ? 'ANSWER' : 'QUESTION' }}</span>
        <strong class="w-fade" :key="active[0]+shown">{{ shown?active[1]:active[0] }}</strong>
        <span class="w-note">{{ shown?'返回题面':'显示答案' }}</span>
      </button>
      <div class="w-row" v-if="shown">
        <button type="button" class="md-action" @click="grade(false)"><RotateCcw /> 再学一次</button>
        <button type="button" class="w-primary" @click="grade(true)"><Check /> 已掌握</button>
      </div>
    </template>
    <div v-else class="w-col done">
      <h3>本轮复习完成</h3><button class="md-action" type="button" @click="reset">重新复习</button>
    </div>
  </section>
</template>

<style scoped>
.study { display: flex; flex-direction: column; align-items: center; gap: 1.1em; justify-content: space-between; min-height: 12em; border: 1px solid var(--rule); background: var(--faint); border-radius: .9em; padding: 1.45em; transition: background-color .32s }
.study[aria-expanded=true] { background: color-mix(in srgb,var(--accent) 12%,transparent) }
.study strong { font-size: 1.74em; letter-spacing: -.03em }
.study[aria-expanded=true] strong { color: var(--strong) }
.done { align-items: center; padding-block: 2em; color: var(--strong) }
.study { min-height: 13em; background: linear-gradient(160deg,var(--wash),transparent 74%), var(--muted-panel); border-color: var(--hairline); box-shadow: inset 0 1px var(--shine); transition: border-color .26s, background-color .26s, scale .26s var(--spring) }
.study:active { scale: .982 }
.study[aria-expanded=true] { border-color: var(--wash-edge); background-color: var(--wash) }
.study strong { font-size: 1.95em; text-wrap: balance }
.study .w-mono { padding: .27em .72em; border-radius: var(--control-round); background: var(--faint) }
.study[aria-expanded=true] strong { animation: answer-in .38s var(--glide) backwards }
@keyframes answer-in { from { opacity: 0; transform: perspective(16em) rotateX(-42deg) translateY(.35em) } }
.done h3 { animation: stage-tick .48s var(--glide) }
</style>
