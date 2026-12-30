<script setup lang="ts">
import { vRail } from '../../engine/feedback'
import type { BlockNode } from '../../engine/model'
import { useControl } from '../../engine/runtime'

const { block } = defineProps<{ block: BlockNode }>()
const { bind, unit, title } = block.props
const { floor, ceiling, stride, current: selected } = useControl(block)
</script>

<template>
  <div class="md-stack">
    <label class="md-tile slider">
      <span>{{ title || '调节数值' }} <output>{{ selected }}{{ unit }}</output></span>
      <input v-model.number="selected" type="range" v-rail class="w-range" :min="floor" :max="ceiling" :step="stride" :disabled="ceiling===floor" :aria-label="title || bind || '调节数值'" />
      <span class="stops" aria-hidden="true"><i v-for="n in 21" :key="n" /></span>
      <span aria-hidden="true"><small>{{ floor }}{{ unit }}</small><small>{{ ceiling }}{{ unit }}</small></span>
    </label>
    <slot />
  </div>
</template>

<style scoped>
.slider { gap: .36em; padding: 1.15em 1.5em }
.slider span { display: flex; justify-content: space-between; align-items: baseline; font-weight: 600 }
.slider output { font-size: 1.55em; color: var(--strong) }
.slider small { color: var(--sub); font-weight: 400 }
.slider input { width: 100%; accent-color: var(--accent); cursor: ew-resize; height: 1.65em; font-size: 1em; margin: 0 }
.slider { gap: .28em; padding-block: .95em }
.slider .stops { align-items: flex-start; margin: -.43em .51em .12em; pointer-events: none }
.stops i { width: 1px; height: .2em; background: var(--hairline) }
.stops i:nth-child(5n+1) { height: .34em; background: var(--sub) }
.slider output { font-weight: 720; font-size: 1.7em; letter-spacing: -.042em }
.slider small { font-size: .78em; font-weight: 530 }
</style>
