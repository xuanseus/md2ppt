<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { RotateCcw, Minus, Plus } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useControl } from '../../engine/runtime'
import { fmt } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const {unit} = block.props
const { floor:min, ceiling:limit, stride:step, current, initial } = useControl(block)
function adjust(by:number) { current.value += by }
</script>

<template>
  <section class="w-col">
    <div class="md-tile">
      <WidgetHead :title="block.props.title"><button type="button" class="w-choice" title="恢复初始值" @click="current=initial"><RotateCcw />重置</button></WidgetHead>
      <div class="w-row control">
        <button type="button" class="adjust" :disabled="current<=+min" :aria-label="'减少 '+step" @click="adjust(-step)"><Minus /></button>
        <output class="w-figure" aria-live="polite"><span v-shift:value="current">{{ fmt(current) }}</span><small class="w-unit">{{ unit }}</small></output>
        <button type="button" class="adjust" :disabled="current>=limit" :aria-label="'增加 '+step" @click="adjust(+step)"><Plus /></button>
      </div>
      <div class="w-bar"><i :style="{width:((current-Number(min))/Math.max(1,limit-Number(min)))*100+'%'}" /></div>
      <small class="w-row w-note"><span>{{ min }}</span>步长 {{ step }}<span>{{ limit }}</span></small>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.w-choice { padding: .46em .8em; font-size: .85em }
.control { justify-content: space-evenly; padding: 1.25em 0 }
.control button { color: var(--accent-ink); background: var(--accent); border-radius: 50%; display: grid; place-items: center; font-size: 1.5em; width: 2.1em; height: 2.1em; transition: opacity .2s,transform .15s }
.control button:disabled { opacity: .28 }
.control button:active { transform: scale(.88) }
output { font-size: 2.9em; min-width: 2.8em; text-align: center }
output span { display: inline-block }
.w-bar { flex: none }
.control { padding: .72em .8em; background: var(--muted-panel); border-radius: min(1.5em,var(--tile-radius)) }
.control .adjust { border-radius: 50%; box-shadow: inset 0 1px var(--shine); transition: scale .24s var(--spring), color .2s, background .2s }
.control .adjust:last-child:enabled { color: var(--accent-ink); background: var(--accent) }
.control .adjust:active:enabled { scale: .86 }
.control output { font-weight: 760 }
</style>
