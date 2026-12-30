<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { ref } from 'vue'
import { Check } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, fmt, num, tagList } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const plans = rowsOf(block)
const annual = ref(false)
const rate = 1-Number(block.props.discount)/100
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title">
      <div class="w-switch" v-travel="annual">
        <button type="button" :aria-pressed="!annual" @click="annual=false"><i v-if="!annual" class="selection-lens" data-travel="lens" aria-hidden="true" />按月</button>
        <button type="button" :aria-pressed="annual" @click="annual=true"><i v-if="annual" class="selection-lens" data-travel="lens" aria-hidden="true" />按年 · 省 {{ block.props.discount }}%</button>
      </div>
    </WidgetHead>
    <div class="plans w-responsive" data-stagger>
      <div class="md-tile" v-for="([label,price,features],i) in plans" :key="i" :data-tone="+block.props.featured===i+1?'accent':'normal'">
        <h3>{{ label }}</h3>
        <div :key="String(annual)" class="w-fade price">{{ block.props.currency }}{{ fmt(num(price) * (annual?12*rate:1)) }}<small>/{{ annual?'年':'月' }}</small></div>
        <ul class="w-list"><li v-for="(entry,n) in tagList(features)" :key="n"><Check />{{ entry }}</li></ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plans { margin-top: 1.35em }
.plans .md-tile { justify-content: start; padding: 1.26em; gap: 1.1em }
.plans h3 { font-size: 1.16em }
.price { font-size: 1.93em; font-weight: 710; letter-spacing: -.05em }
.price small { font-size: .46em; font-weight: 450; margin-left: .32em }
ul { border-top: 1px solid currentColor; padding-top: 1em; font-size: .89em }
li { display: flex; align-items: baseline; gap: .55em }
li svg.lucide { width: .93em; height: .93em; align-self: center }
</style>
