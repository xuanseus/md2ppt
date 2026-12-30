<script setup lang="ts">
import { CircleCheck, Info, Lightbulb, TriangleAlert } from '@lucide/vue'
import type { BlockNode } from '../../engine/model'
const { block } = defineProps<{ block: BlockNode }>()
const icons = new Map([['tip',Lightbulb], ['info',Info], ['warning',TriangleAlert], ['success',CircleCheck]])
</script>
<template>
  <aside class="md-tile callout" :data-kind="block.props.kind">
    <span class="mark"><component :is="icons.get(block.props.kind)" aria-hidden="true" /></span>
    <div class="md-stack">
      <h3 v-if="block.props.title">{{ block.props.title }}</h3>
      <slot />
    </div>
  </aside>
</template>
<style scoped>
.callout { --signal: var(--strong); display: grid; align-content: center; grid-template-columns: auto minmax(0,1fr); gap: 1.3em;
  background: color-mix(in srgb, var(--signal) 8%, var(--panel)); border-color: color-mix(in srgb,var(--signal) 42%,transparent) }
.callout[data-kind=warning] { --signal: var(--bad) }
.callout[data-kind=success] { --signal: var(--good) }
.callout[data-kind=info] { --signal: color-mix(in srgb, #377dff 62%,var(--ink)) }
.md-stack { gap: .65em }
.mark { color: var(--signal); width: 2.8em; height: 2.8em; border-radius: .75em; display: grid; place-items: center; background: color-mix(in srgb, currentColor 13%, transparent) }
.mark svg.lucide { width: 1.5em; height: 1.5em }
h3 { color: var(--signal) }
@container (width < 19em) { .callout { grid-template-columns: 1fr; gap: .65em; padding: 1em } }
.callout { gap: 1em; padding: 1.32em 1.48em; box-shadow: inset .16em 0 var(--signal),var(--panel-shadow) }
.callout .mark { border-radius: 50%; width: 2.55em; height: 2.55em }
.callout .mark svg { animation: stage-tick .42s .16s var(--glide) backwards }
.callout .md-stack { gap: .42em }
</style>
