<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowDown, ArrowUp, Shuffle } from '@lucide/vue'
import { type BlockNode, itemsOf } from '../../engine/model'
import { shuffled } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = itemsOf(block)
const ids = rows.map((_,i)=>i)
const order = ref(ids.slice(1).concat(ids.slice(0,1)))
const checked = ref(false)
const correct = computed(() => order.value.every((n,i)=>i===n))
function swap(index: number, delta: number) {
  const previous = order.value.splice(index,1)
  order.value.splice(index+delta,0,...previous)
  checked.value = false
}
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <button type="button" class="md-action" @click="order=shuffled(ids);checked=false"><Shuffle /> 打乱</button>
    </WidgetHead>
    <TransitionGroup name="move" class="w-list" tag="ol">
      <li v-for="(n,i) in order" :key="n" class="w-row w-panel" :class="{good: checked && n===i, bad:checked && n!==i}">
        <span><b class="w-mono">{{ i+1 }}</b>{{ rows[n] }}</span>
        <div class="w-line">
          <button type="button" :aria-label="'上移'+rows[n]" :disabled="i===0" @click="swap(i,-1)"><ArrowUp /></button>
          <button type="button" :aria-label="'下移'+rows[n]" :disabled="i===rows.length-1" @click="swap(i,1)"><ArrowDown /></button>
        </div>
      </li>
    </TransitionGroup>
    <div class="w-row"><output>{{ checked ? correct?'恭喜，顺序正确！':'调整标红的步骤后再试' : '使用上下箭头调整顺序' }}</output>
      <button class="w-primary" type="button" @click="checked=true">检查顺序</button>
    </div>
  </section>
</template>

<style scoped>
li.w-panel { padding-block: .65em }
b { margin-right: 1em }
.good { color: var(--good) }
.bad { color: var(--bad) }
li button { padding: .12em .32em }
li button:hover:enabled { color: var(--strong) }
li button:disabled { opacity: .25 }
.move-move { transition: transform .34s cubic-bezier(.22,.7,.22,1) }
output { font-size: .92em; color: var(--sub) }
.w-list li { border: 1px solid var(--hairline); background: var(--muted-panel); padding-inline: .9em; gap: .5em }
.w-list li.good, .w-list li.bad { border-color: currentColor }
.w-list b { display: inline-grid; place-items: center; width: 1.9em; height: 1.9em; border-radius: 50%; background: var(--wash); color: var(--strong) }
li button { border-radius: 50%; width: 2.08em; height: 2.08em; display: grid; place-items: center; background: var(--faint) }
li button:enabled:hover { background: var(--wash) }
.move-move { transition: transform .38s var(--glide) }
</style>
