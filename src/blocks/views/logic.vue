<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const modes = { AND:'与门',OR:'或门',XOR:'异或门',NAND:'与非门' }
type Gate = keyof typeof modes
const gate = ref(block.props.gate as Gate)
const a = ref(true), b = ref(false)
const calc = (x:boolean,y:boolean)=>({ AND:x&&y, OR:x||y, XOR:x!==y, NAND:!(x&&y) })[gate.value]
const inputs = [[false,false],[false,true],[true,false],[true,true]]
const out = computed(()=>calc(a.value,b.value))
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title">
      <div class="w-switch" v-travel="gate">
        <button v-for="(text,key) in modes" :key="key" type="button" :aria-pressed="gate===key" @click="gate=key"><i v-if="gate===key" class="selection-lens" data-travel="lens" aria-hidden="true" />{{ text }}</button>
      </div>
    </WidgetHead>
    <div class="logic">
      <div class="circuit">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M10 20 H26 V39 H43" :class="{on:a}"/>
          <path d="M10 80 H26 V61 H43" :class="{on:b}"/>
          <path d="M57 50 H91" :class="{on:out}"/>
        </svg>
        <button type="button" class="node" :aria-pressed="a" @click="a=!a">A · {{ +a }}</button>
        <button type="button" class="node bottom" :aria-pressed="b" @click="b=!b">B · {{ +b }}</button>
        <strong>{{ gate }}</strong>
        <output class="node" aria-live="polite" :class="{on:out}">Y · {{ +out }}</output>
      </div>
      <div class="truth">
        <header><span>A</span><span>B</span><span>Y</span></header>
        <button type="button" v-for="([x,y],i) in inputs" :key="i" :aria-pressed="x===a&&y===b" @click="a=x;b=y"><span>{{ +x }}</span><span>{{ +y }}</span><b>{{ +calc(x,y) }}</b></button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.logic { display: grid; grid-template-columns: minmax(0,2.4fr) minmax(0,1fr); gap: 1em; align-items: center; padding-top: .69em }
.circuit { position: relative; height: 13em; font-family: var(--mono) }
svg { position: absolute; inset: 0; width: 100%; height: 100% }
path { stroke: var(--rule); stroke-width: 2; fill: none; vector-effect: non-scaling-stroke; transition: stroke .2s }
path.on { stroke: var(--accent) }
.node,strong { position: absolute; display: grid; place-items: center; padding: .82em .2em; width: 21%; border-radius: .68em; background: var(--panel); border: .1em solid var(--rule); top: 20%; transform: translateY(-50%); transition: all .22s }
.node.bottom { top: 80% }
output.node { right: 0; top: 50% }
strong { width: 26%; height: 50%; top: 50%; left: 37%; color: var(--strong); font-size: 1.25em }
[aria-pressed=true],output.on { color: var(--accent-ink); background: var(--accent) }
.truth { font-family: var(--mono); display: grid; gap: .38em }
.truth > * { display: grid; grid-template-columns: repeat(3,1fr); text-align: center; padding: .47em; border-radius: .48em }
.truth button { background-color: var(--faint) }
.truth button[aria-pressed=true] { background-color: var(--accent) }
@container (width < 32em) { .logic { grid-template-columns: 1fr } }
</style>
