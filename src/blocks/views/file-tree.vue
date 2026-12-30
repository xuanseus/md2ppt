<script setup lang="ts">
import { shallowRef } from 'vue'
import { FileText, FolderTree } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'
import FileBranch from '../FileBranch.vue'
import { fileTree } from '../tree'

const { block } = defineProps<{ block: BlockNode }>()
const { roots, first } = fileTree(block)
const current = shallowRef(first)
</script>
<template>
  <section class="md-tile tree">
    <h2><FolderTree aria-hidden="true" />{{ block.props.title || '文件结构' }}</h2>
    <div v-if="current" class="body">
      <FileBranch :items="roots" :current="current.path" @choose="current = $event" />
      <aside :key="current.path" aria-live="polite">
        <FileText aria-hidden="true" />
        <strong>{{ current.name }}</strong>
        <code>{{ current.path }}</code>
        <MarkdownText v-if="current.description" :text="current.description" />
      </aside>
    </div>
    <p v-else class="md-fallback">请添加文件路径，每行一条</p>
  </section>
</template>
<style scoped>
h2 { display: flex; gap: .6em; align-items: center }
.body { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25em; font-size: .93em; align-items: center }
aside { display: flex; flex-direction: column; gap: .85em; padding: 1.45em; background: var(--faint); border: 1px solid var(--rule); border-radius: .8em; animation: appear-up .25s ease }
aside svg.lucide { width: 2.5em; height: 2.5em; color: var(--strong) }
strong { font-size: 1.2em }
code { font-size: .88em; color: var(--sub) }
@container (width < 30em) { .body { grid-template-columns: minmax(0,1fr) } }
.tree h2 { padding-bottom: .68em; border-bottom: 1px solid var(--hairline) }
.body aside { background: linear-gradient(145deg,var(--wash),transparent 115%), var(--faint); border: 1px solid var(--hairline); border-radius: min(.88em,var(--tile-radius)) }
.body aside code { color: var(--strong); font-size: .86em }
</style>
