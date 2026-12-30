<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { type BlockNode, itemsOf } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import MarkdownText from '../../stage/MarkdownText.vue'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const items = itemsOf(block)
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="focus-list">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div class="sentences" v-travel="step" :style="{ '--dim': +block.props.dim/100 }" data-stagger>
      <button v-for="(item,i) in items" :key="i" :aria-current="step===i?'step':undefined"
        type="button" @click="setStep(i)">
          <i v-if="i===step" data-travel="marker" aria-hidden="true" />
          <MarkdownText inline :text="item" /></button>
    </div>
  </section>
</template>

<style scoped>
.sentences { display: flex; flex-direction: column; align-items: start; gap: .74em; margin-top: 2em }
.sentences button { font-size: clamp(1.15em,4.6cqw,2.3em); font-weight: 650; text-align: left; opacity: var(--dim); letter-spacing: -.03em; border-inline-start: .12em solid transparent; padding-left: .6em; transition: opacity .32s, color .3s, translate .34s, border-color .3s }
.sentences button:hover { opacity: .76 }
.sentences button[aria-current] { opacity: 1; color: var(--strong); border-color: var(--accent); translate: .22em }
.sentences { gap: .58em; margin-top: 1.42em }
.sentences button { position: relative; border: none; padding: .14em .66em; opacity: max(.54,var(--dim)) }
.sentences button[aria-current] { translate: 0 0; background: linear-gradient(90deg,var(--wash),transparent); border-radius: .13em }
.sentences i { position: absolute; height: 78%; top: 11%; left: 0; width: .13em; background: var(--accent); border-radius: 1em }
.sentences :deep(.md-prose) { line-height: 1.38; text-wrap: balance }
</style>
