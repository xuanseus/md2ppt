<script setup lang="ts">
import { computed } from 'vue'
import { numberIn, type BlockNode } from '../../engine/model'
import { useValue, useRuntime } from '../../engine/runtime'
import { useAnimatedNumber } from '../../engine/motion'

const { block } = defineProps<{ block: BlockNode }>()
const value = useValue(block)
const target = computed(() => numberIn(value.value, 0, 100, 0))
const { reduced } = useRuntime()
const current = useAnimatedNumber(() => target.value, () => reduced.value)
</script>

<template>
  <div class="md-tile progress" :class="block.props.type" role="progressbar" :aria-label="block.props.title || '进度'"
    :aria-valuenow="target" aria-valuemin="0" aria-valuemax="100">
    <div class="gauge">
      <span v-if="block.props.type === 'ring'" class="dial" aria-hidden="true" />
      <svg v-if="block.props.type === 'ring'" viewBox="0 0 108 108" aria-hidden="true">
        <circle class="track" cx="54" cy="54" r="47" />
        <circle v-if="current > 0" class="fill" cx="54" cy="54" r="47" pathLength="100"
          stroke-dasharray="100" :stroke-dashoffset="100 - current" transform="rotate(-90 54 54)" />
      </svg>
      <strong>{{ Math.round(current) }}<small>%</small></strong>
    </div>
    <div v-if="block.props.title" class="gauge-title">{{ block.props.title }}</div>
    <div v-if="block.props.type === 'bar'" class="progress-track"><span :style="{ transform: 'scaleX(' + current / 100 + ')' }" /></div>
  </div>
</template>

<style scoped>
.progress { gap: .75em; padding: 1.2em }
.ring { align-items: center }
.ring .gauge { position: relative; width: min(67cqw, 12em, 41cqh); aspect-ratio: 1; display: grid; place-items: center }
.md-wide-end > .md-node:last-child > .ring { flex-direction: row; gap: 1.5em }
.md-wide-end > .md-node:last-child > .ring .gauge { width: min(26cqw,6em,21cqh); flex: none }
.md-wide-end > .md-node:last-child > .ring .gauge strong { font-size: 1.48em }
.ring svg { position: absolute; width: 100%; height: 100%; fill: none; stroke-width: 8; stroke-linecap: round }
.track { stroke: color-mix(in srgb, var(--ink) 13%, transparent) }
.fill { stroke: var(--accent) }
.gauge strong { font-size: min(14cqw,2.7em); font-weight: 660; line-height: 1; letter-spacing: -.04em }
.gauge small { font-size: .64em; margin-left: .06em }
.gauge-title { color: var(--sub); font-size: .97em; font-weight: 500 }
.progress-track { width: 100%; height: .72em; border-radius: 2em; background: var(--faint); overflow: hidden }
.progress-track span { height: 100%; display: block; background: var(--accent); transform-origin: 0 50%; border-radius: inherit }
.bar { display: grid; grid-template-columns: 1fr auto; align-content: center; align-items: center; gap: 1em }
.bar .gauge { grid-area: 1 / 2; font-size: .74em }
.bar .gauge-title { grid-area: 1 / 1 }
.bar .progress-track { grid-column: 1 / -1 }
.ring .gauge { isolation: isolate }
.dial {
  position: absolute; inset: 14%; pointer-events: none; border-radius: 50%;
  background: repeating-conic-gradient(var(--hairline) 0deg 1deg, transparent 1deg 9deg);
  mask: radial-gradient(closest-side, transparent 90%, black 92%);
}
.gauge strong { font-weight: 730; letter-spacing: -.045em }
.gauge small { font-size: .58em; margin-left: .08em; font-weight: 570 }
.progress-track { height: .63em; background: var(--hairline) }
.progress-track span { background: linear-gradient(97deg,var(--signal),var(--accent)); box-shadow: inset 0 .06em 0 #ffffff32 }
@container (width < 12em) { .dial { display: none } }
</style>
