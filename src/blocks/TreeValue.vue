<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
const { value, depth, name, expand } = defineProps<{ value: unknown; name: string; depth: number; expand: number }>()
const items = value && typeof value==='object' ? Object.entries(value) : []
const braces = Array.isArray(value) ? ['[',']'] : ['{','}']
</script>
<template>
  <details v-if="items.length && depth<18" :open="depth<expand">
    <summary><ChevronRight /><strong>{{ name }}</strong> {{ braces[0] }} {{ items.length }} {{ braces[1] }}</summary>
    <div class="children">
      <TreeValue v-for="[key,item] in items" :key="key" :name="key" :value="item" :depth="depth+1" :expand="expand" />
    </div>
  </details>
  <p v-else><strong>{{ name }}</strong><span>:</span> <b :class="typeof value">{{ JSON.stringify(value) }}</b></p>
</template>
<style scoped>
summary,p { display: flex; gap: .5em; padding-block: .22em; color: var(--sub); align-items: baseline; overflow-wrap: anywhere }
summary { cursor: pointer; list-style: none; align-items: center }
summary:hover { color: var(--ink) }
summary svg { transition: transform .2s }
[open] > summary svg { transform: rotate(90deg) }
strong { color: var(--ink); font-weight: 550 }
b { color: var(--strong); font-weight: 480 }
.string { color: var(--good) }
.children { margin-left: .6em; border-left: 1px solid var(--rule); padding-left: 1.4em }
details[open] > .children { animation: stage-settle .29s var(--glide) backwards }
summary { border-radius: .35em; transition: background-color .2s }
summary:hover, summary:focus-visible { background: var(--wash) }
.children { border-left-color: var(--hairline) }
p .number { color: var(--strong); font-weight: 640 }
</style>
