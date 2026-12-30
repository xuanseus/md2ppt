<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { computed } from 'vue'
import { Star } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { reviewsOf } from '../data'
import { fmt } from '../helpers'
import StepControls from '../StepControls.vue'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const reviews = reviewsOf(block)
const { step, setStep } = useSteps(block)
const current = computed(() => reviews[step.value])
const average = reviews.reduce((s,r)=>s+Number(r[1]),0)/Math.max(1,reviews.length)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small v-if="current">平均 {{ fmt(average,1) }} / 5</small></WidgetHead>
    <p v-if="!current" class="md-fallback">每行填写「姓名 | 0 至 5 的评分 | 评价」</p>
    <blockquote v-if="current" class="w-col" v-shift:panel="step">
      <div class="stars" :aria-label="current[1]+' 星'">
        <Star v-for="i in 5" :style="{ '--start': i*50+'ms' }" :key="i" :fill="i<=Number(current[1])?'currentColor':'none'" />
      </div>
      <p>{{ current[2] }}</p>
      <strong>{{ current[0] }}</strong>
    </blockquote>
    <footer v-if="current" class="w-row">
      <div class="w-line">
        <button v-for="(r,i) in reviews" :key="i" type="button" :aria-label="r[0]" :aria-pressed="step===i" @click="setStep(i)" />
      </div>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </footer>
  </section>
</template>

<style scoped>
blockquote { padding: 1.3em 1.6em }
.stars { display: flex; gap: .26em; color: var(--strong) }
p { font-size: 1.42em; font-weight: 550; text-wrap: balance; line-height: 1.65 }
strong { color: var(--sub) }
footer .w-line { gap: .48em }
footer .w-line button { width: .72em; height: .72em; border-radius: 1em; background: var(--rule); transition: width .28s,background .28s }
footer .w-line [aria-pressed=true] { width: 2.15em; background: var(--accent) }
blockquote { border-left: .17em solid var(--accent); padding: .48em 1.45em }
blockquote p { font-weight: 600; line-height: 1.5; text-wrap: pretty }
.stars svg { animation: w-pop .42s var(--start) var(--spring) backwards }
footer button[aria-pressed=true] { width: 1.56em; border-radius: 1em }
footer button { transition: width .35s var(--glide),background-color .32s }
</style>
