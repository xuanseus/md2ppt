<script setup lang="ts">
import { ArrowUpRight, Copy } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import { linkUrl } from '../../engine/markdown'
import { useCopy } from '../../engine/clipboard'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { copy, status } = useCopy()
const href = linkUrl(block.props.url)
</script>

<template>
  <section class="md-tile call" data-stagger>
    <h2>{{ block.props.title }}</h2>
    <MarkdownText v-if="bodyOf(block)" :text="bodyOf(block)" />
    <div v-if="href" class="w-line">
      <a class="w-primary" :href="href" target="_blank" rel="noopener noreferrer">{{ block.props.label }} <ArrowUpRight /></a>
      <button class="md-action" type="button" @click="copy(href)"><Copy /> {{ status==='copied'?'已复制':'复制链接' }}</button>
    </div>
    <p v-if="status==='manual'" class="w-note">{{ href }}</p>
    <p v-if="!href" class="md-fallback">请填写完整的网页链接或 mailto 邮件地址</p>
  </section>
</template>

<style scoped>
.call { align-items: center; padding: 3em 2em; gap: 1.2em; text-align: center;
 background: radial-gradient(ellipse at bottom,color-mix(in srgb,var(--accent) 16%,transparent),transparent 74%),var(--panel) }
.call h2 { font-size: 2.5em; letter-spacing: -.045em }
.w-line { justify-content: center; margin-top: .7em }
.md-prose { color: var(--sub) }
.call { background: radial-gradient(ellipse at 50% 110%,var(--wash),transparent 68%), var(--panel) }
.call .w-primary svg { transition: translate .25s var(--spring) }
.call .w-primary:hover svg { translate: .12em -.12em }
.call .w-line { gap: .64em; margin-top: .65em }
</style>
