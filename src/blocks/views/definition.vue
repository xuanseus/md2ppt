<script setup lang="ts">
import { BookA, ChevronDown } from '@lucide/vue'
import { type BlockNode, bodyOf } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
</script>

<template>
  <section class="md-tile term">
    <div class="w-line"><BookA /> <span class="w-mono">{{ block.props.label }}</span></div>
    <h2>{{ block.props.title }} <small>{{ block.props.term }}</small></h2>
    <MarkdownText :text="bodyOf(block)" />
    <details v-if="block.props.example">
      <summary>查看示例 <ChevronDown /></summary>
      <p class="w-fade">{{ block.props.example }}</p>
    </details>
  </section>
</template>

<style scoped>
.term { padding: 2em; align-content: start; gap: 1.3em }
.term h2 { font-size: 2.52em; line-height: 1.1; letter-spacing: -.04em }
.term small { color: var(--strong); font-size: .6em; font-weight: 500; margin-left: .14em }
.w-line svg { color: var(--strong); font-size: 1.3em }
details { border-top: 1px solid var(--rule); padding-top: 1em }
summary { display: flex; align-items: center; gap: .6em; cursor: pointer; color: var(--strong); font-weight: 600 }
summary svg { transition: transform .22s }
[open] svg { transform: rotate(180deg) }
p { margin-top: .75em; color: var(--sub) }
.term .w-line { border-bottom: 1px solid var(--hairline); padding-bottom: .76em }
.term .w-line .lucide { color: var(--strong); animation: stage-tick .36s .16s var(--glide) backwards }
.term h2 { font-weight: 740; letter-spacing: -.046em }
.term details { padding: .61em 1em; border-radius: min(.76em,var(--control-round)); background-color: var(--faint) }
.term details[open] { background-color: var(--wash) }
.term details[open] summary { color: var(--strong) }
</style>
