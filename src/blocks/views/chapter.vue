<script setup lang="ts">
import { type BlockNode, bodyOf } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <section class="chapter" data-stagger>
    <div class="chapter-no">{{ block.props.number }}</div>
    <div class="words">
      <strong>{{ block.props.label }}</strong>
      <h2>{{ block.props.title }}</h2>
      <MarkdownText v-if="bodyOf(block)" :text="bodyOf(block)" />
    </div>
  </section>
</template>

<style scoped>
.chapter { display: flex; align-items: center; gap: 2.15em; border-block: 1px solid var(--rule); padding-block: 2.8em }
.chapter-no { color: var(--accent); font: 770 23cqw/1 var(--heading-font); letter-spacing: -.08em }
.words { min-width: 0 }
strong { font: .88em var(--mono); letter-spacing: .15em; color: var(--strong) }
h2 { font-size: clamp(1.6em,5.8cqw,2.6em); line-height: 1.22; margin-block: .48em; letter-spacing: -.03em }
.md-prose { color: var(--sub) }
@container (width < 25em) { .chapter { flex-direction: column; align-items: flex-start; gap: .7em; padding: 1em } }
.chapter { position: relative; padding-block: 3.15em; gap: clamp(1em,6cqw,3.2em) }
.chapter::before { content: ''; position: absolute; top: -1px; left: 0; background: var(--accent); height: .14em; width: 22%; transform-origin: left; animation: stage-scan .82s .18s var(--glide) backwards }
.chapter-no { font-size: min(25cqw,11em); line-height: .88; letter-spacing: -.065em; color: var(--strong) }
.words h2 { font-weight: 760; text-wrap: balance; margin-block: .34em }
@container (width < 25em) { .chapter { padding: 1.35em .2em } }
</style>
