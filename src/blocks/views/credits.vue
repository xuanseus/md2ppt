<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const items = rowsOf(block)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="credits">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="names" data-stagger>
      <button v-for="([role,names],i) in items" :key="i" type="button" :aria-current="i===step?'step':undefined"
        @click="setStep(i)"><span>{{ role }}</span><i /><strong>{{ names }}</strong></button>
    </div>
    <p v-if="block.props.note" class="w-mono">{{ block.props.note }}</p>
  </section>
</template>

<style scoped>
.credits { display: grid; gap: 1.36em; padding-block: 1em }
.names { display: grid }
button { display: flex; align-items: center; gap: 1.2em; padding: .96em .4em; font-size: 1.18em; color: var(--sub); transition: color .26s, transform .26s }
button:hover, [aria-current] { color: var(--strong); transform: translateX(.45em) }
i { flex: 1; border-top: 1px dashed currentColor; opacity: .45 }
strong { font-size: 1.1em; letter-spacing: .05em }
p { text-align: right }
.names { border-top: 1px solid var(--hairline); border-bottom: 1px solid var(--hairline) }
button { padding-inline: .76em; border-radius: min(.75em,var(--control-round)); transition: color .24s, transform .33s var(--glide), background-color .24s }
button[aria-current] { background: var(--wash); transform: none }
[aria-current] i { opacity: .9; border-top-style: solid; transform-origin: left; animation: stage-scan .46s var(--glide) backwards }
</style>
