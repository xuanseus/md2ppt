<script setup lang="ts">
import { ref } from 'vue'
import { Check, Shuffle } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { hue, rowsOf, shuffled } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const pairs = rowsOf(block)
const order = ref(pairs.map((_,i)=>(i+1)%pairs.length))
const selected = ref(-1)
const matched = ref(new Set<number>())
const error = ref(false)
// Both lists use identical row tracks. Endpoints follow the shuffled order
// without layout reads, even when the entire stage is scaled or mirrored.
const y = (i:number) => (i + .5) * 100 / Math.max(1, pairs.length)
const connection = (i:number) => `M0 ${y(i)} C48 ${y(i)},52 ${y(order.value.indexOf(i))},100 ${y(order.value.indexOf(i))}`
function check(index: number) {
  if (selected.value<0) return
  error.value = index!==selected.value
  if (!error.value) { matched.value.add(index); selected.value=-1 }
}
function restart() {
  selected.value=-1
  matched.value.clear()
  error.value=false
  order.value=shuffled(order.value)
}
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>已配对 {{ matched.size }} / {{ pairs.length }}</small></WidgetHead>
    <div class="pairs">
      <svg class="connections" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path v-for="i in matched" :key="i" :d="connection(i)" :stroke="hue(i)"
          fill="none" vector-effect="non-scaling-stroke" />
      </svg>
      <div class="w-list">
        <button v-for="([left],i) in pairs" :key="i" type="button" class="w-choice"
          :class="{ paired:matched.has(i) }" :style="{ '--pair': hue(i) }" :disabled="matched.has(i)" :aria-pressed="selected===i" @click="selected=i;error=false">
          <Check v-if="matched.has(i)" /><span>{{ left }}</span>
        </button>
      </div>
      <div class="w-list">
        <button v-for="index in order" :key="index" type="button" class="w-choice"
          :class="{ paired:matched.has(index) }" :style="{ '--pair':hue(index) }"
          :disabled="selected<0 || matched.has(index)" @click="check(index)">
          <Check v-if="matched.has(index)" />{{ pairs[index][1] }}
        </button>
      </div>
    </div>
    <footer class="w-row">
      <span role="status" :class="error?'w-bad':'w-note'">{{ matched.size===pairs.length?'全部匹配成功':error?'再试一次':selected<0?'先选左侧词语':'在右侧选择对应项' }}</span>
      <button type="button" class="md-action" @click="restart"><Shuffle /> 重新配对</button>
    </footer>
  </section>
</template>

<style scoped>
.pairs { --bridge: clamp(2em, 13cqw, 5em); display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: var(--bridge); position: relative }
.pairs .w-list { grid-auto-rows: 1fr; gap: 0 }
.w-list .w-choice { margin-block: .28em; padding: .82em .92em; transition: border-color .24s, background-color .24s }
.w-choice:disabled { opacity: .78 }
.w-choice.paired { opacity: 1; background: color-mix(in srgb,var(--pair) 14%,transparent); border-color: var(--pair) }
.w-choice.paired svg { color: var(--pair); animation: stage-tick .28s var(--glide) }
.connections { position: absolute; width: var(--bridge); height: 100%; left: 50%; translate: -50% 0; top: 0; overflow: visible; pointer-events: none }
.connections path { stroke-width: max(2px,.12em); stroke-linecap: round; animation: stage-reveal-line .54s var(--glide) backwards }
.w-bad { animation: stage-tick .22s var(--glide) }
</style>
