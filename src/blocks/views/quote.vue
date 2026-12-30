<script setup lang="ts">
import { bodyOf, type BlockNode } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'
const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <figure class="quote" :class="{ center: block.props.align === 'center' }" data-stagger>
    <svg viewBox="0 0 52 40" aria-hidden="true">
      <path d="M22 2C9 6 3 15 3 29v9h19V20h-9c0-6 3-10 11-13L22 2Zm25 0C34 6 28 15 28 29v9h19V20h-9c0-6 3-10 11-13L47 2Z" />
    </svg>
    <blockquote><MarkdownText :text="bodyOf(block)" /></blockquote>
    <figcaption v-if="block.props.author || block.props.source">
      <strong>{{ block.props.author }}</strong><span>{{ block.props.source }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.quote { display: grid; gap: 1.5em; padding: 1.6em 1em }
.center { justify-items: center; text-align: center }
svg { width: 3.5em; fill: var(--accent) }
blockquote { font-weight: 600; font-size: clamp(1.26em, 5.1cqw, 2.1em); text-wrap: balance; letter-spacing: -.025em }
blockquote :deep(.md-prose) { line-height: 1.56 }
figcaption { color: var(--sub); display: flex; align-items: center; gap: 1.1em }
figcaption::before { content: ''; width: 2em; height: .12em; display: block; background: var(--accent) }
figcaption strong { color: var(--ink) }
.quote { gap: 1.22em }
.quote svg { width: 2.85em; color: var(--strong) }
.quote blockquote { font-weight: 610; letter-spacing: -.026em }
.quote figcaption { gap: .78em; margin-top: .55em; font-size: .95em }
.quote figcaption::before { transform-origin: left; animation: stage-scan .55s .32s var(--glide) backwards }
.quote figcaption span:not(:empty) { padding-left: .78em; border-left: 1px solid var(--hairline) }
</style>
