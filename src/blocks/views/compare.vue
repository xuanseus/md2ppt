<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import StepControls from '../StepControls.vue'
const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="compare">
    <header>
      <h2>{{ block.props.title || '对比' }}</h2>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </header>
    <slot />
    <div class="panels" data-stagger :style="{ '--options': Math.max(1,Math.min(3,block.panels.length)) }">
      <div v-for="(panel,i) in block.panels" :key="i" class="md-tile"
        :class="{ selected: step === i }" :data-tone="step === i && block.props.emphasis === 'fill' ? 'accent' : 'normal'">
        <button type="button" :aria-pressed="step === i" @click="setStep(i)">
          <strong>{{ panel.title }}</strong><ArrowUpRight aria-hidden="true" />
        </button>
        <slot name="panel" :panel="panel" />
      </div>
    </div>
    <p v-if="!block.panels.length" class="md-fallback">在 #### 后写出方案名称</p>
  </section>
</template>
<style scoped>
.compare { display: grid; gap: 1.15em }
header, button { display: flex; align-items: center; justify-content: space-between; gap: .65em }
header { flex-wrap: wrap }
.panels { display: grid; grid-template-columns: repeat(var(--options), minmax(0,1fr)); gap: 1.2em }
.md-tile { justify-content: flex-start; gap: 1em; transition: background-color .35s, color .25s,border-color .25s,transform .3s }
.md-tile.selected { border-color: var(--accent); transform: translateY(-.23em); box-shadow: inset 0 0 0 .06em var(--accent) }
.md-tile.selected:not([data-tone=accent]) { background: color-mix(in srgb,var(--panel) 90%,var(--accent)) }
button { width: 100%; padding: .15em 0 .9em; text-align: left; border-bottom: 1px solid var(--rule) }
button strong { font-size: 1.22em }
button svg { transition: transform .2s }
button:hover svg { transform: translate(.18em,-.18em) }
[aria-pressed=true] { color: var(--strong) }
.panels :deep(.md-prose) { font-size: .95em }
@container (width < 25em) { .panels { grid-template-columns: 1fr } }
.panels .md-tile { padding: 1.42em; transition: background-color .36s, color .24s, border-color .3s, translate .38s var(--glide) }
.panels .md-tile.selected { transform: none; translate: 0 -.24em; box-shadow: inset 0 0 0 .06em var(--accent),var(--elevation) }
.panels button { border-bottom-color: color-mix(in srgb,currentColor 19%,transparent) }
.panels button .lucide { width: 1.78em; height: 1.78em; padding: .35em; border-radius: 50%; background: color-mix(in srgb,currentColor 9%,transparent); transition: rotate .36s var(--spring) }
.panels [aria-pressed=true] .lucide { rotate: 45deg }
</style>
