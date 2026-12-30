<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import { ref, computed, watch } from 'vue'
import { type BlockNode } from '../../engine/model'
import { percent } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const denominator = ref(+block.props.denominator)
const numerator = ref(Math.min(+block.props.numerator,denominator.value))
watch(denominator,n=>numerator.value=Math.min(numerator.value,n))
const point = (n:number) => {
  const angle = Math.PI*2*n/denominator.value
  return (106+Math.sin(angle)*98)+' '+(106-Math.cos(angle)*98)
}
const sectors = computed(()=>Array.from({length:denominator.value},(_,i)=>
  'M106 106 L'+point(i)+' A98 98 0 0 1 '+point(i+1)+'Z'))
function gcd(a:number,b:number):number {return b?gcd(b,a%b):a}
const divisor = computed(()=>gcd(numerator.value,denominator.value))
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>选择分子与分母，观察面积变化</small></WidgetHead>
    <div class="w-grid2">
      <svg viewBox="0 0 212 212" :aria-label="numerator+'/'+denominator" role="img">
        <path v-for="(path,i) in sectors" :key="i" :d="path" :class="{filled:i<numerator}" @click.stop="numerator=numerator===i+1?i:i+1" />
      </svg>
      <div class="w-col">
        <div class="w-line">
          <output class="ratio" aria-live="polite"><strong>{{ numerator }}</strong><strong>{{ denominator }}</strong></output>
          <span>≈</span><strong class="w-figure">{{ percent(numerator,denominator) }}</strong>
        </div>
        <label>分子<input v-model.number="numerator" type="range" v-rail class="w-range" min="0" :max="denominator" aria-label="分子"></label>
        <label>分母<input v-model.number="denominator" type="range" v-rail class="w-range" min="2" max="16" aria-label="分母"></label>
        <p class="w-note">最简分数　{{ numerator/divisor }} / {{ denominator/divisor }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.w-grid2 { align-items: center }
svg { width: 100%; max-width: 16em; margin: auto }
path { fill: var(--rule); stroke: var(--panel); stroke-width: 2.5; cursor: pointer; transition: fill .21s,transform .21s; transform-origin: center }
path.filled { fill: var(--accent) }
path:hover { transform: scale(1.045) }
.ratio { display: grid; text-align: center; font: 1.65em/1.28 var(--mono); min-width: 1.7em }
.ratio strong:first-child { border-bottom: .095em solid currentColor; color: var(--strong) }
</style>
