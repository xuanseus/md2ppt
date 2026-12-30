<script setup lang="ts">
import { useId } from 'vue'
import { ChevronRight } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
const { block } = defineProps<{ block: BlockNode }>()
const id = useId()
</script>
<template>
  <section class="md-tile accordion" :aria-label="block.props.title || '折叠面板'">
    <h2 v-if="block.props.title">{{ block.props.title }}</h2>
    <slot />
    <div class="questions" data-stagger>
      <details v-for="(panel, i) in block.panels" :key="i" :name="block.props.mode === 'single' ? id : undefined"
        :open="i === +block.props.active - 1">
        <summary><ChevronRight aria-hidden="true" />{{ panel.title }}</summary>
        <div class="md-stack"><slot name="panel" :panel="panel" /></div>
      </details>
    </div>
  </section>
</template>
<style scoped>
details { border-top: 1px solid var(--rule) }
summary { display: flex; align-items: center; gap: .7em; font-weight: 600; list-style: none; cursor: pointer; padding-block: .73em }
summary::-webkit-details-marker { display: none }
summary:hover, details[open] summary { color: var(--strong) }
summary svg { transition: rotate .2s }
details[open] summary svg { rotate: 90deg }
.md-stack { padding: .05em 0 .9em 1.85em; color: var(--sub) }
@media (prefers-reduced-motion: no-preference) {
  details::details-content {
    interpolate-size: allow-keywords;
    overflow: clip;
    contain: layout;
    transition: block-size .26s, content-visibility .26s;
    transition-behavior: allow-discrete;
  }
  details:not([open])::details-content { block-size: 0 }
}
.questions { display: grid; gap: .52em }
.questions details { background: var(--faint); padding: 0 1em; border: 1px solid transparent; border-radius: min(.78em,var(--control-round)); transition: background-color .3s, border-color .3s }
.questions details[open] { background: var(--wash); border-color: var(--wash-edge) }
.questions details[open] .md-stack { animation: stage-settle .32s var(--glide) backwards }
.questions summary .lucide { width: 1.48em; height: 1.48em; padding: .24em; background: var(--faint); border-radius: 50% }
.questions [open] summary .lucide { background: var(--accent); color: var(--accent-ink) }
</style>
