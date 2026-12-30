<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const initial = String(+block.props.value)
const display = ref(initial)
const expression = ref('')
const stored = ref<number>()
const op = ref('')
const fresh = ref(true)
const keys = ['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','=']
const valid = computed(()=>Number.isFinite(Number(display.value)))
function result(value:number) {
  display.value = Number.isFinite(value)?String(Number(value.toPrecision(12))):'错误'
  fresh.value=true
}
function press(key:string) {
  if (key==='AC') {
    stored.value=undefined; op.value=''; display.value='0'; fresh.value=true; expression.value=''
  } else if (/^[0-9.]$/.test(key)) {
    if (fresh.value || !valid.value) { display.value='0'; expression.value='' }
    fresh.value=false
    if (key==='.' && display.value.includes('.')) return
    if(display.value.length<13) display.value=display.value==='0'&&key!=='.'?key:display.value+key
  } else if(valid.value) {
    const b=+display.value, a=stored.value
    if(key==='±') { expression.value=''; display.value=String(-b); fresh.value=false; return }
    if(key==='%') { expression.value=b+' %'; result(b/100); fresh.value=false; return }
    if(key==='⌫') {
      const shorter = display.value.slice(0,-1)
      if (!fresh.value) display.value=shorter && Number.isFinite(+shorter)?shorter:'0'
      return
    }
    if(a!==undefined && !fresh.value) {
      expression.value = `${a} ${op.value} ${b} =`
      if(op.value==='+') result(a+b)
      if(op.value==='−') result(a-b)
      if(op.value==='×') result(a*b)
      if(op.value==='÷') result(a/b)
    }
    op.value = key==='='||!valid.value?'':key
    stored.value = op.value?+display.value:undefined
    fresh.value = true
  }
}
</script>

<template>
  <section class="md-tile calc">
    <WidgetHead :title="block.props.title"><small>按输入顺序计算</small></WidgetHead>
    <div class="readout">
      <small class="w-mono">{{ op ? stored+' '+op : expression || '　' }}</small>
      <output v-shift:value="display" aria-live="polite" :class="{compact:display.length>10}">{{ display }}</output>
    </div>
    <div class="keys" data-stagger>
      <button type="button" v-for="key in keys" :key="key" :class="{ operator: '÷×−+'.includes(key), active:op===key&&fresh }"
        :aria-label="key==='⌫'?'退格':key==='AC'?'清零':key" @click="press(key)">{{ key }}</button>
    </div>
  </section>
</template>

<style scoped>
.calc { width: min(100%,20.5em); margin: auto; gap: .72em; padding: 1.15em; border-radius: min(1.6em, var(--tile-radius)) }
.calc :deep(.w-head) { margin: 0; row-gap: .22em }
.calc :deep(.w-head h2) { font-size: 1.16em }
.readout {
  border-radius: min(.82em,var(--tile-radius)); text-align: end;
  padding: .72em 1em; background: var(--muted-panel); box-shadow: inset 0 1px .22em var(--shade);
}
.readout small { display: block; letter-spacing: .03em; line-height: 1.4; min-height: 1.4em }
output {
  display: block; font: 620 2.36em/1.3 var(--sans); color: var(--strong);
  letter-spacing: -.035em; font-variant-numeric: tabular-nums; height: 1.3em;
}
output.compact { font-size: 1.42em; line-height: 2.16; height: 2.16em }
.keys { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: .48em }
.keys button {
  min-height: 2.5em; padding: .42em .12em; font-size: 1.15em; font-weight: 590;
  border-radius: var(--control-round); box-shadow: inset 0 1px var(--shine);
  background: color-mix(in srgb, var(--ink) 8%, transparent);
  transition: scale .24s var(--spring), background-color .24s, color .24s;
}
.keys button:nth-child(-n+3) { background: color-mix(in srgb, var(--ink) 17%, transparent) }
.keys button.operator { color: var(--strong); background: var(--wash) }
.keys button:hover { outline: .08em solid var(--wash-edge); outline-offset: -.08em }
.keys button:active { background-color: var(--wash-edge) }
@media (prefers-reduced-motion:no-preference) { .keys button:active { scale: .92 } }
.keys button.active, .keys button:last-child { background: var(--accent); color: var(--accent-ink) }
.keys button.active { animation: stage-tick .29s var(--glide) }
.keys button:last-child { box-shadow: inset 0 1px #fff4, 0 .18em .65em var(--wash) }
</style>
