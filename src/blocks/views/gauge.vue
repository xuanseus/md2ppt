<script setup lang="ts">
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { useRuntime, useValue } from '../../engine/runtime'
import { useAnimatedNumber } from '../../engine/motion'
import { fmt, bounded } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const value = useValue(block)
const { reduced } = useRuntime()
const current = useAnimatedNumber(() => bounded(value.value,0,+block.props.max), () => reduced.value)
const ratio = computed(() => current.value / +block.props.max)
</script>

<template>
  <section class="md-tile gauge-panel">
    <h2>{{ block.props.title }}</h2>
    <div class="face" role="meter" :aria-label="block.props.title" :aria-valuenow="bounded(value,0,+block.props.max)" aria-valuemin="0" :aria-valuemax="+block.props.max">
      <svg viewBox="0 0 220 123" aria-hidden="true">
        <path d="M14 110 A96 96 0 0 1 206 110" pathLength="100" stroke="var(--rule)" />
        <path v-if="current>0" d="M14 110 A96 96 0 0 1 206 110" pathLength="100" stroke="var(--accent)" stroke-dasharray="100" :stroke-dashoffset="100-ratio*100" />
        <line v-for="i in 21" :key="i" x1="110" x2="110" y1="29" :y2="i%5===1?38:33" stroke="var(--sub)" :transform="'rotate('+(-90+(i-1)*9)+' 110 110)'" />
        <g :transform="'rotate('+(-90+ratio*180)+' 110 110)'">
          <path class="needle" d="M105 110L110 44 115 110Z" fill="var(--ink)" />
        </g>
        <circle cx="110" cy="110" r="8" fill="var(--ink)" />
          <circle cx="110" cy="110" r="4.5" fill="var(--accent)" />
      </svg>
      <div class="w-row w-note"><span>0</span><span>{{ block.props.max }}</span></div>
    </div>
    <div class="w-figure">{{ fmt(current,1) }}<span class="w-unit">{{ block.props.unit }}</span></div>
  </section>
</template>

<style scoped>
.gauge-panel { align-items: center }
.face { width: min(95%, 20em) }
.face svg { width: 100%; display: block }
.face svg > path { stroke-width: 14; stroke-linecap: round; fill: none }
.face line { stroke-width: 1.25 }
.gauge-panel { gap: 1em }
.face svg { background: radial-gradient(ellipse at 50% 92%,var(--wash), transparent 56%) }
.face .w-note { font-size: .78em; font-weight: 580 }
.gauge-panel .w-figure { font-weight: 750; letter-spacing: -.05em }
</style>
