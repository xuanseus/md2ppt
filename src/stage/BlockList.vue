<script setup lang="ts">
import { type Component } from 'vue'
import { type BlockNode, type DocNode, type Panel } from '../engine/model'
import { useRuntime } from '../engine/runtime'
import { cellStyle } from '../engine/layout'
import { vEntry } from '../engine/motion'
import MarkdownText from './MarkdownText.vue'

const views = import.meta.glob<Component>('../blocks/views/*.vue', { eager: true, import: 'default' })
const props = defineProps<{ nodes: DocNode[]; cols?: number; bento?: boolean; fillEnd?: boolean; motion?: boolean }>()
const runtime = useRuntime()
const viewFor = (name: string) => views[`../blocks/views/${name}.vue`]
// Independent siblings may share a slide with a multi-step diagram. Only an
// explicit reveal hides them while earlier cues are playing.
const visible = (block: BlockNode) => runtime.thumbnail || block.props.trigger !== 'step' || runtime.cue.value >= block.start

const ownMotion = (block: BlockNode) => block.props.trigger === 'step' ||
  ['anim','duration','delay','ease','stagger'].some(key => Object.hasOwn(block.attrs,key))

function entry(block: BlockNode) {
  const { anim, duration, delay, ease, stagger } = block.props
  return {
    name: props.motion || ownMotion(block) ? anim : 'none',
    duration: +duration, delay: +delay, ease, stagger: +stagger, active: visible(block), reduced: runtime.reduced.value,
  }
}
</script>

<template>
  <template v-for="(node, index) in nodes" :key="node.line">
    <div v-if="node.kind === 'markdown'" class="md-node md-text" :style="cellStyle(node, index, nodes.length, cols ?? 1, !!bento)">
      <MarkdownText :text="node.text" />
    </div>
    <div v-else v-entry="entry(node)" class="md-node" :class="{ 'is-waiting': !visible(node) }"
      :data-block="node.name" :data-own-entry="ownMotion(node) || undefined" :data-source-line="node.line"
      :inert="visible(node) ? undefined : true"
      :style="cellStyle(node, index, nodes.length, cols ?? 1, !!bento, fillEnd)">
      <component :is="viewFor(node.name)" v-if="viewFor(node.name)" :block="node">
        <template #default="layout">
          <BlockList :nodes="node.children" :cols="layout?.cols" :bento="layout?.bento" />
        </template>
        <template #panel="{ panel }: { panel: Panel }">
          <BlockList :nodes="panel.children" />
        </template>
      </component>
      <p v-else class="md-fallback">第 {{ node.line }} 行 · 未识别组件 {{ node.name }}</p>
    </div>
  </template>
</template>
