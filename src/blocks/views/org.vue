<script setup lang="ts">
import { ref } from 'vue'
import { type BlockNode } from '../../engine/model'

const { block } = defineProps<{ block: BlockNode }>()
const current = ref(0)
</script>

<template>
  <section class="org">
    <h2>{{ block.props.title }}</h2>
    <div class="teams" data-stagger :style="{ '--count':Math.max(1,block.panels.length) }">
      <div v-for="(panel,i) in block.panels" :key="i" class="team">
        <button type="button" :aria-pressed="current===i" @click="current=i">{{ panel.title }}</button>
        <div v-if="current===i" class="w-panel w-fade"><slot name="panel" :panel="panel" /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.org { display: flex; flex-direction: column; align-items: center; gap: 3em; --branch: 1.5em }
h2 { position: relative; padding: .65em 1.65em; background: var(--accent); color: var(--accent-ink); border-radius: .6em; font-size: 1.2em }
h2::after,.team::before { content: ''; height: 1.25em; width: 1px; background: var(--sub); position: absolute; top: 100%; left: 50% }
.teams { display: grid; grid-template-columns: repeat(var(--count),minmax(0,1fr)); width: 100%; position: relative; min-height: 9em }
.teams::before { content: ''; height: 1px; background: var(--sub); position: absolute; top: -1.5em; inset-inline: calc(50% / var(--count)) }
.team { padding-inline: .42em; text-align: center; position: relative }
.team::before { top: -1.5em; height: var(--branch) }
.team button { width: 100%; font-weight: 630; padding: .76em .25em; border-radius: .66em; background: var(--panel); border: 1px solid var(--rule) }
.team button:is(:hover,[aria-pressed=true]) { color: var(--strong); border-color: var(--accent) }
.team .w-panel { text-align: left; margin-top: .55em; font-size: .85em }
@container (width < 25em) { .teams { font-size: .82em } .team .w-panel { padding: .45em } }
.org h2 { border-radius: min(.91em,var(--control-round)); box-shadow: inset 0 1px #fff5,0 .23em .62em var(--wash) }
.teams::before { animation: stage-scan .58s var(--glide) backwards }
.team:has(button[aria-pressed=true])::before { background: var(--accent); width: .1em; transform-origin: top; animation: stage-rise .36s var(--glide) backwards }
.team button { transition: background-color .24s,border-color .24s; box-shadow: var(--elevation) }
.team button[aria-pressed=true] { background: var(--wash) }
.team .w-panel { box-shadow: none; border: 1px solid var(--hairline); background: var(--panel) }
</style>
