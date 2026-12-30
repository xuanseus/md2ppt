<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import FrameSwap from '../FrameSwap.vue'
import { computed } from 'vue'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { imageUrl } from '../../engine/markdown'
import { rowsOf } from '../helpers'
import MarkdownText from '../../stage/MarkdownText.vue'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const items = rowsOf(block)
const { step, setStep } = useSteps(block)
const active = computed(() => items[step.value])
</script>

<template>
  <section v-if="active" class="story w-grid2">
    <div class="image" :class="{right:block.props.side==='right'}">
      <FrameSwap :index="step"><img :src="imageUrl(active[0])" :alt="active[1]" /></FrameSwap>
    </div>
    <div class="copy w-col">
      <div class="md-label">{{ block.props.title }}</div>
      <div v-shift:panel="step">
        <h2>{{ active[1] }}</h2>
        <MarkdownText v-if="active[2]" :text="active[2]" />
      </div>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </div>
  </section>
  <p v-else class="md-fallback">每行依次填写图片、标题和正文</p>
</template>

<style scoped>
.story { gap: 2em }
.image { position: relative; min-height: 18em; border-radius: var(--tile-radius); overflow: hidden }
.image.right { order: 1 }
.image { box-shadow: var(--elevation) }
.copy .md-label { display: flex; gap: .77em; align-items: center }
.copy .md-label::after { content: ''; height: 1px; background: var(--wash-edge); flex: 1 }
.copy { padding-block: 1.25em; justify-content: space-between }
.copy h2 { font-size: 2.3em; letter-spacing: -.045em; line-height: 1.15; margin-bottom: .58em }
.copy .md-prose { color: var(--sub) }
.copy h2 { text-wrap: balance; font-weight: 760 }
@container (width < 25em) { .image { min-height: 12em } .image.right { order: 0 } .copy { padding-block: 0 } }
</style>
