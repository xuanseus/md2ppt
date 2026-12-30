<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="deck-stack">
    <WidgetHead :title="block.props.title" :count="block.count" :step="step" @change="setStep" />
    <div class="stacked" :style="{ '--offset': (+block.props.depth / 16)+'em' }">
      <div v-for="(panel,i) in block.panels" :key="i" class="md-tile" :inert="i===step ? undefined : true"
        :class="{ past:i<step }" :style="{ '--depth': Math.max(0,Math.min(i-step,3)), zIndex: block.panels.length-i }">
        <div class="w-mono">{{ String(i+1).padStart(2,'0') }} <i /></div>
        <h3>{{ panel.title }}</h3>
        <slot name="panel" :panel="panel" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.stacked { display: grid; padding: 1em 1em calc(1em + 3 * var(--offset)); perspective: 90em }
.stacked > div { grid-area: 1/1; min-height: 12em; padding: 2.1em; background: color-mix(in srgb,var(--panel),var(--ink) calc(var(--depth)*9%)); transform-origin: center bottom;
  transform: translateY(calc(var(--depth)*var(--offset))) scale(calc(1 - var(--depth)*.055));
  transition: transform .42s cubic-bezier(.23,.7,.25,1), opacity .24s, background-color .36s }
.stacked > .past { transform: translate(-14%,-8%) rotate(-5deg); opacity: 0 }
.stacked h3 { font-size: 1.78em; color: var(--strong) }
.stacked > div { transition: transform .54s var(--glide), opacity .32s, background-color .42s; box-shadow: 0 -.06em 0 var(--shine),0 .35em 1.5em var(--shade) }
.stacked > .past { transform: translate(-18%,-10%) rotate(-6deg) rotateY(16deg); opacity: 0 }
.w-mono { display: flex; align-items: center; gap: 1em }
.w-mono i { height: 1px; flex: 1; background: var(--hairline) }
</style>
