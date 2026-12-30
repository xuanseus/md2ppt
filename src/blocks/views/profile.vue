<script setup lang="ts">
import { type BlockNode, bodyOf } from '../../engine/model'
import { imageUrl } from '../../engine/markdown'
import { tagList } from '../helpers'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <section class="md-tile profile">
    <img v-if="imageUrl(block.props.avatar)" :src="imageUrl(block.props.avatar)" alt="">
    <b v-else>{{ block.props.title?.charAt(0) }}</b>
    <div class="w-col">
      <span v-if="block.props.role" class="md-label">{{ block.props.role }}</span>
      <h2>{{ block.props.title }}</h2>
      <MarkdownText :text="bodyOf(block)" />
      <div v-if="block.props.tags" class="w-line" data-stagger><span v-for="(tag,i) in tagList(block.props.tags)" :key="i" class="w-tag">{{ tag }}</span></div>
    </div>
  </section>
</template>

<style scoped>
.profile { padding: 2em; display: grid; grid-template-columns: minmax(0,1fr) minmax(0,2.2fr); align-items: center; gap: 2em }
img,b { display: grid; place-items: center; width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 50%; font-size: 4em; background: var(--accent); color: var(--accent-ink) }
h2 { font-size: 2.3em }
.md-label { margin: 0 }
.md-prose { color: var(--sub) }
@container (width < 26em) { .profile { grid-template-columns: 1fr; gap: 1.25em } img,b { width: 28cqw } }
.profile { overflow: hidden; background: radial-gradient(ellipse at 0% 0%, var(--wash), transparent 67%),var(--panel) }
.profile > :is(img,b) { outline: .016em solid var(--wash-edge); outline-offset: .09em; box-shadow: 0 .18em .48em var(--shade) }
.profile .w-line { gap: .45em }
.profile .md-label { font-size: .83em; letter-spacing: .08em }
.profile h2 { line-height: 1.12; letter-spacing: -.04em }
.profile .w-tag { background: var(--wash); color: var(--strong); border: none }
</style>
