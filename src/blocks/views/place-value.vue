<script setup lang="ts">
import { ref, computed } from 'vue'
import { RotateCcw, ChevronUp, ChevronDown } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const labels = ['千位','百位','十位','个位']
const start = () => block.props.value.padStart(4,'0').split('').map(Number)
const digits = ref(start())
const partsOfNumber = computed(()=>digits.value.map((d,i)=>d*10**(3-i)))
const total = computed(()=>partsOfNumber.value.reduce((sum,n)=>sum+n,0))
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><button type="button" class="w-choice" @click="digits=start()"><RotateCcw />还原</button></WidgetHead>
    <div class="places">
      <div v-for="(label,i) in labels" :key="i" class="w-panel" :style="{ '--place':hue(i) }">
        <span>{{ label }}</span>
        <button type="button" :aria-label="label+'加一'" :disabled="digits[i]===9" @click="digits[i]++"><ChevronUp /></button>
        <strong :key="digits[i]">{{ digits[i] }}</strong>
        <button type="button" :aria-label="label+'减一'" :disabled="!digits[i]" @click="digits[i]--"><ChevronDown /></button>
        <div class="beads" aria-hidden="true"><i v-for="n in 9" :key="n" :class="{ full:n<=digits[i] }"/></div>
      </div>
    </div>
    <output aria-live="polite"><span>{{ partsOfNumber.join(' + ') }} = </span><b class="w-figure">{{ total }}</b></output>
  </section>
</template>

<style scoped>
.w-choice { padding: .43em .8em; font-size: .86em }
.places { display: grid; grid-template-columns: repeat(4,1fr); gap: .72em }
.places > div { display: grid; justify-items: center; padding: .88em .3em; gap: .3em }
.places strong { font: 650 2.5em/1 var(--mono); animation: w-pop .24s ease-out }
.places button { border-radius: .35em; padding: .32em .75em; color: var(--place) }
.places button:hover:enabled { background: var(--faint) }
button:disabled { opacity: .23 }
.beads { display: grid; grid-template-columns: repeat(3,1fr); gap: .24em }
i { width: .7em; height: .7em; border-radius: 50%; background: var(--rule); transition: background .23s }
i.full { background: var(--place) }
output { text-align: center; font-variant-numeric: tabular-nums }
output b { font-size: 1.78em; margin-left: .28em }
.places .w-panel { border-top: .15em solid var(--place); background: color-mix(in srgb,var(--place) 8%,var(--panel)); border-radius: min(.86em,var(--tile-radius)) }
.places button { border-radius: 50%; transition: color .24s, scale .26s var(--spring) }
.places button:hover:enabled { color: var(--place); scale: 1.15 }
.beads .full { animation: stage-tick .32s var(--glide); box-shadow: inset 0 1px #fff5 }
output { padding-top: .86em; border-top: 1px solid var(--hairline) }
</style>
