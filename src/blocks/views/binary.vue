<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const bits = [128,64,32,16,8,4,2,1]
const n = ref(+block.props.value)
const active = (weight:number)=>Boolean(n.value & weight)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>点击一位翻转 0 和 1</small></WidgetHead>
    <div class="byte">
      <button v-for="(weight,i) in bits" :key="weight" type="button" :aria-label="'权值 '+weight" :aria-pressed="active(weight)" @click="n^=weight">
        <small>2<sup>{{ 7-i }}</sup></small><b :key="String(active(weight))">{{ active(weight)?1:0 }}</b><span>{{ weight }}</span>
      </button>
    </div>
    <input type="range" v-rail class="w-range" v-model.number="n" min="0" max="255" aria-label="十进制数值">
    <div class="w-row">
      <p class="w-note">{{ bits.filter(active).join(' + ') || '0' }} = <strong>{{ n }}</strong></p>
      <output aria-live="polite" class="w-mono">HEX　0x{{ n.toString(16).toUpperCase().padStart(2,'0') }}</output>
    </div>
  </section>
</template>

<style scoped>
.byte { display: grid; grid-template-columns: repeat(8,1fr); gap: .52em; margin: .86em 0 }
button { display: grid; justify-items: center; background: var(--faint); border: 1px solid var(--rule); border-radius: .7em; font-family: var(--mono); padding: .9em .05em; gap: .83em; transition: background .18s,transform .18s }
button:hover { transform: translateY(-.2em) }
b { font-size: 2.1em; animation: w-pop .28s ease-out }
span,small { font-size: .84em }
[aria-pressed=true] { color: var(--accent-ink); background: var(--accent) }
p strong { color: var(--strong); font-size: 1.58em }
@container (width < 23em) { .byte { gap: .22em; font-size: .76em } }
</style>
