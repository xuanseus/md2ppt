<script setup lang="ts">
import { TrendingUp, Route } from '@lucide/vue'
import { bodyOf, type BlockNode } from '../../engine/model'
import { useValue, useRuntime } from '../../engine/runtime'
import { useAnimatedNumber } from '../../engine/motion'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
const target = useValue(block)
const { reduced } = useRuntime()
const current = useAnimatedNumber(() => target.value, () => reduced.value)
function format(num: number) {
  const precision = Math.min(2, String(Number(target.value.toFixed(2))).split('.')[1]?.length ?? 0)
  return num.toLocaleString('en-US', { maximumFractionDigits: precision, minimumFractionDigits: precision })
}
</script>

<template>
  <div class="md-tile metric" :data-tone="block.props.tone">
    <svg v-if="block.props.tone === 'accent'" class="terrain" viewBox="0 0 160 160" aria-hidden="true" preserveAspectRatio="none">
      <path v-for="n in 18" :key="n" pathLength="1" :style="{ '--order': n }" :transform="'translate('+ (n * 5) +' '+ (n * 3) +')'"
        d="M 4 170 C -15 116, 72 139, 61 99 S 35 57, 91 52 S 99 -15, 165 -28" />
    </svg>
    <div class="metric-title">
      <Route v-if="block.props.unit === 'km'" aria-hidden="true" /><TrendingUp v-else aria-hidden="true" />
      {{ block.props.title }}
    </div>
    <div class="metric-value">
      <span class="sr-only">{{ format(target) }} {{ block.props.unit }}</span>
      <span aria-hidden="true">{{ format(current) }}</span>
      <small aria-hidden="true">{{ block.props.unit }}</small>
    </div>
    <MarkdownText v-if="bodyOf(block)" :text="bodyOf(block)" />
  </div>
</template>

<style scoped>
.metric { gap: .8em; justify-content: space-between; overflow: hidden; isolation: isolate; padding: 1.5em }
.terrain { position:absolute; inset: 0; width:100%; height:100%; stroke: currentColor; fill:none; stroke-width:.55; opacity:.24; z-index:-1 }
.metric-title { display: flex; gap: .52em; align-items: center; font-weight: 630; font-size: 1em }
.metric-value { font-weight: 750; font-size: clamp(1.35em, 17.5cqw, 4em); line-height: 1.07; letter-spacing: -.05em }
.metric-value small { margin-left: .28em; font-size: .39em; opacity: .94; letter-spacing: 0; font-weight: 570 }
.md-prose { font-size: .9em; color: var(--sub) }
@container (width < 10em) { .metric-title { flex-wrap: wrap } }
.metric-title .lucide { background: var(--faint); border-radius: 50%; padding: .28em; width: 1.76em; height: 1.76em }
.metric[data-tone=accent] .metric-title .lucide { background: color-mix(in srgb, currentColor 11%, transparent) }
.terrain { mask-image: linear-gradient(115deg,transparent 15%,black 85%) }
.terrain path { stroke-dasharray: 1; animation: stage-draw 1.05s calc(var(--order) * 21ms) var(--glide) backwards }
@container (width < 13em) { .metric { padding: 1.28em 1em } }
</style>
