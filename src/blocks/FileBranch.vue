<script setup lang="ts">
import { ChevronRight, Folder, FileText, FileCode, FileJson } from '@lucide/vue'
import type { FileItem } from './tree'
defineProps<{ items: FileItem[]; current: string }>()
defineEmits<{ choose: [item: FileItem] }>()
const icon = (path: string) => path.endsWith('.json') ? FileJson
  : /\.(js|ts|jsx|tsx|vue|css|py|html|go|java|rs)$/i.test(path) ? FileCode : FileText
</script>
<template>
  <ul>
    <li v-for="item in items" :key="item.path">
      <details v-if="item.children.length" open>
        <summary><ChevronRight /><Folder />{{ item.name }}</summary>
        <FileBranch :items="item.children" :current="current" @choose="$emit('choose',$event)" />
      </details>
      <button v-else type="button" :aria-pressed="current === item.path" @click="$emit('choose',item)">
        <component :is="icon(item.name)" />{{ item.name }}
      </button>
    </li>
  </ul>
</template>
<style scoped>
ul { list-style: none; min-width: 0; font-family: var(--mono) }
details > ul { margin-left: .9em; padding-left: .82em; border-left: 1px solid var(--rule) }
summary,button { width: 100%; display: flex; align-items: center; gap: .57em; text-align: left; cursor: pointer;
  padding: .4em .5em; border-radius: .42em; color: var(--sub); list-style: none; transition: background-color .16s }
summary::-webkit-details-marker { display: none }
summary svg.lucide:first-child { width: .86em; transition: transform .25s }
summary svg:nth-child(2) { color: var(--strong) }
details[open] > summary svg:first-child { transform: rotate(90deg) }
button { padding-left: 1.9em }
button[aria-pressed=true] { color: var(--strong); background-color: color-mix(in srgb,var(--accent) 14%,transparent) }
button:hover, summary:hover { background-color: var(--faint) }
details[open] > ul { animation: stage-settle .28s var(--glide) backwards }
button[aria-pressed=true] { box-shadow: inset .15em 0 var(--accent) }
button[aria-pressed=true] .lucide { animation: stage-tick .28s var(--glide) }
</style>
