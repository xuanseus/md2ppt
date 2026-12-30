<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { rowsOf } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block)
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title" />
    <ul data-stagger :style="{ '--count': block.props.cols }">
      <li v-for="([icon,title,text],i) in rows" :style="{ '--order': Math.min(i,7) }" :key="i">
        <b>{{ title ? icon : i+1 }}</b>
        <div><h3>{{ title || icon }}</h3><p class="w-note" v-if="text">{{ text }}</p></div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
ul { display: grid; gap: .5em 1.6em; grid-template-columns: repeat(var(--count),minmax(0,1fr)); margin-top: 1em }
li { display: flex; gap: 1em; align-items: start; border-top: 1px solid var(--rule); padding: 1.15em 0 }
li b { display: grid; place-items: center; background: color-mix(in srgb,var(--accent) 14%,transparent); color: var(--strong); font-size: 1.15em; border-radius: .63em; height: 2.36em; min-width: 2.36em; padding: .24em }
p { margin-top: .46em }
@container (width < 24em) { ul { grid-template-columns: 1fr } }
li { gap: .85em; align-items: flex-start; padding-block: 1em }
li b { background: var(--wash); border: 1px solid var(--wash-edge); border-radius: min(.85em,var(--control-round)); animation: w-pop .42s calc(var(--order) * 65ms) var(--spring) backwards }
li h3 { font-size: 1.16em; letter-spacing: -.015em }
li p { margin-top: .32em; text-wrap: pretty }
</style>
