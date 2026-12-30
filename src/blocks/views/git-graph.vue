<script setup lang="ts">
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf, hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block)
const { step, setStep } = useSteps(block)
const branches = [...new Set(rows.map(([name])=>name))]
const heads = new Map<string,number>()
const commits = rows.map(([name,label,from],i) => {
  const lane = branches.indexOf(name)
  const links = [heads.get(name), heads.get(from)].filter((n):n is number=>n!==undefined)
  heads.set(name,i)
  return { name,label,lane,links: links.length || !i ? links : [i-1] }
})
const cx = (n:number) => 12+24*commits[n].lane
const cy = (n:number) => 12+24*n
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title" :step="step" :count="block.count" @change="setStep" />
    <div v-if="commits.length" class="graph">
      <svg aria-hidden="true" :viewBox="'0 0 '+branches.length*24+' '+commits.length*24"
        :style="{width:branches.length*2.7+'em',height:commits.length*2.7+'em'}">
        <g :class="{ current:i===step }" v-for="(commit,i) in commits" :key="i" :opacity="i > step ? .3 : 1">
          <path pathLength="1" v-for="link in commit.links" :key="link" fill="none" stroke-width="1.9" :stroke="hue(commit.lane)"
            :d="'M'+cx(link)+' '+cy(link)+' C'+cx(link)+' '+(cy(link)+13)+','+cx(i)+' '+(cy(i)-13)+','+cx(i)+' '+cy(i)" />
        </g>
        <circle :cx="cx(step)" :cy="cy(step)" r="9" :fill="hue(commits[step].lane)" class="halo" />
        <circle v-for="(commit,i) in commits" :key="i" :cx="cx(i)" :cy="cy(i)" :r="i===step?5.4:3.3"
          :fill="hue(commit.lane)" stroke="var(--panel)" stroke-width="1.1" :opacity="i > step ? .3 : 1" />
      </svg>
      <div>
        <button v-for="(commit,i) in commits" :key="i" type="button" :aria-current="i===step?'step':undefined" @click="setStep(i)">
          <code :style="{borderColor:hue(commit.lane)}">{{ commit.name }}</code><span>{{ commit.label }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.graph { display: flex; align-items: start; gap: .8em }
svg { flex: none; max-width: 35% }
g,circle { transition: opacity .3s, r .3s }
.graph > div { flex: 1; min-width: 0 }
.graph button { display: flex; width: 100%; align-items: center; gap: .82em; height: 2.7em; padding-inline: .68em; color: var(--sub); text-align: left; border-radius: .48em; transition: background .2s }
button span { font-size: .93em }
button code { border: 1px solid; border-radius: .42em; padding: .18em .52em; font-size: .8em }
.graph button:hover,.graph button[aria-current] { color: var(--ink); background: var(--faint) }
@container (width < 26em) { .graph { font-size: .77em } }
.graph .current path { stroke-dasharray: 1; animation: stage-draw .45s var(--glide) backwards }
.halo { opacity: .26; transition: cx .36s var(--glide), cy .36s var(--glide), fill .26s }
.graph button[aria-current] { background: var(--wash); box-shadow: inset .15em 0 var(--accent) }
.graph button[aria-current] code { animation: stage-tick .29s var(--glide) }
.graph button code { background: var(--muted-panel); font-weight: 540 }
</style>
