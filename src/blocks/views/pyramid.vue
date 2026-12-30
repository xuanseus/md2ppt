<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const layers = rowsOf(block)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="w-grid2">
      <div class="pyramid" data-stagger>
        <button v-for="([label],i) in layers" :key="i" type="button" :aria-current="step===i?'step':undefined"
          :style="{ width:100-62*i/layers.length+'%' }" @click="setStep(i)">{{ label }}</button>
      </div>
      <div v-if="layers[step]" :key="step" class="copy w-fade">
        <span class="w-mono">LEVEL {{ String(step+1).padStart(2,'0') }}</span>
        <h3>{{ layers[step][0] }}</h3><p class="w-note">{{ layers[step][1] }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pyramid { display: flex; flex-direction: column-reverse; align-items: center; gap: .24em }
.pyramid button { padding: .9em 1.7em; font-weight: 640; background: var(--faint); clip-path: polygon(1.3em 0, calc(100% - 1.3em) 0, 100% 100%,0 100%); transition: background .2s, color .2s }
.pyramid button:is(:hover,:focus-visible) { background: var(--rule) }
.pyramid button[aria-current] { background: var(--accent); color: var(--accent-ink) }
.copy { align-self: center; padding-inline: 1em }
.copy h3 { font-size: 2em; color: var(--strong); margin: .42em 0 }
.pyramid button { background: color-mix(in srgb,var(--accent) 8%,var(--muted-panel)); transition: scale .32s var(--glide), color .24s, background .24s }
.pyramid button[aria-current] { scale: 1.025; box-shadow: inset 0 1px #fff5 }
.copy { padding-inline-start: 1.12em; border-inline-start: .14em solid var(--accent) }
.copy .w-mono { font-size: .78em; letter-spacing: .12em }
.copy h3 { font-weight: 730; letter-spacing: -.032em }
</style>
