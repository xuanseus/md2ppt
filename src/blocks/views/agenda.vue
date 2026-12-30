<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useRuntime } from '../../engine/runtime'
import { rowsOf } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const items = rowsOf(block)
const focus = ref(0)
const { jump, pages } = useRuntime()
function follow(index: number) {
  focus.value = index
  const page = Number(items[index][0])
  if (pages > 1 && Number.isInteger(page) && page >= 1 && page <= pages) jump(page-1)
}
</script>

<template>
  <section class="agenda">
    <h2>{{ block.props.title || '目录' }}</h2>
    <nav class="w-col" data-stagger :aria-label="block.props.title || '目录'">
      <button v-for="([page,label,detail],i) in items" :key="i" type="button"
        :aria-pressed="focus === i" @click="follow(i)">
        <b>{{ String(i+1).padStart(2,'0') }}</b>
        <span>{{ label || page }}<small v-if="detail && focus===i" class="w-fade">{{ detail }}</small></span>
        <em v-if="label">P. {{ page }}</em><ArrowUpRight />
      </button>
    </nav>
  </section>
</template>

<style scoped>
.agenda { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.8fr); gap: 1.8em }
.agenda h2 { font-size: 2.2em; line-height: 1.22; letter-spacing: -.04em }
button { display: flex; align-items: baseline; gap: 1em; text-align: left; padding: .65em .25em 1em; border-bottom: 1px solid var(--rule); transition: color .22s }
button:hover, [aria-pressed=true] { color: var(--strong) }
b, em { font: .85em var(--mono) }
span { font-size: 1.2em; font-weight: 620 }
small { display: block; margin-top: .45em; font-size: .78em; font-weight: 430; color: var(--sub) }
em { margin-left: auto; white-space: nowrap }
svg { align-self: center }
@container (width < 27em) { .agenda { grid-template-columns: 1fr } }
.agenda h2 { font-size: clamp(1.65em,6.7cqw,3em); text-wrap: balance }
button { align-items: center; padding: .85em .38em; gap: .78em }
button b { color: var(--strong); font-feature-settings: 'tnum'; white-space: nowrap; flex-shrink: 0 }
button em { color: var(--sub); font-size: .77em }
button svg.lucide { border-radius: 50%; padding: .34em; width: 2em; height: 2em; background: var(--faint); transition: background-color .24s, rotate .32s var(--spring) }
button:is(:hover,[aria-pressed=true]) svg.lucide { rotate: 45deg; background: var(--accent); color: var(--accent-ink) }
</style>
