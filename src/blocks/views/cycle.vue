<script setup lang="ts">
import { computed } from 'vue'
import { RefreshCw } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import { rowsOf } from '../helpers'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const rows = rowsOf(block)
const angle = (i: number) => i * Math.PI * 2 / rows.length
const current = computed(() => rows[step.value])
</script>

<template>
  <section v-if="current" class="w-grid2 orbit">
    <div class="ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="72" stroke-width="1.5" stroke="var(--rule)" fill="none" />
        <circle class="lap" cx="100" cy="100" r="72" pathLength="100" stroke-dasharray="100"
          :stroke-dashoffset="100 - step*100/rows.length" transform="rotate(-90 100 100)" />
        <path v-for="(_,i) in rows" :key="i" d="M96 23 L102 28 L96 33" fill="none" stroke-width="2"
          :transform="'rotate('+(i+.5)*360/rows.length+' 100 100)'" :stroke="i===step?'var(--accent)':'var(--sub)'" />
      </svg>
      <strong>{{ block.props.title }}</strong>
      <button v-for="([label],i) in rows" :key="i" :style="{left:50+Math.sin(angle(i))*36+'%',top:50-Math.cos(angle(i))*36+'%'}"
        type="button" :aria-current="i===step?'step':undefined" @click="setStep(i)">{{ label }}</button>
    </div>
    <div class="info w-col">
      <div class="w-mono">0{{ step+1 }} / 0{{ rows.length }}</div>
      <div :key="step" class="w-fade"><h2>{{ current[0] }}</h2><p>{{ current[1] }}</p></div>
      <button type="button" class="md-action" @click="setStep((step+1)%rows.length)">
        {{ step===block.count?'返回起点':'下一环节' }}<RefreshCw />
      </button>
    </div>
  </section>
  <p v-else class="md-fallback">每行输入一个环节</p>
</template>

<style scoped>
.orbit { align-items: center; gap: 2em }
.ring { position: relative; aspect-ratio: 1; width: min(100%,19em); justify-self: center; display: grid; place-items: center }
.ring > svg { position: absolute; inset: 0; width: 100% }
.ring strong { max-width: 40%; font-size: 1.17em; text-align: center }
.ring button { position: absolute; border-radius: 1.2em; padding: .52em .9em; min-width: 4em; background: var(--panel); border: 1px solid var(--rule); translate: -50% -50%; transition: background-color .22s, color .22s }
.ring button:hover { border-color: var(--accent) }
.ring button[aria-current] { background: var(--accent); color: var(--accent-ink); font-weight: 620 }
.info { align-items: start; gap: 1.3em }
h2 { font-size: 2.3em; margin-bottom: .34em; color: var(--strong) }
p { color: var(--sub); line-height: 1.7 }
.lap { fill: none; stroke: var(--accent); stroke-width: 1.75; transition: stroke-dashoffset .58s var(--glide) }
.ring button { box-shadow: var(--elevation) }
.ring button[aria-current] { animation: stage-tick .34s var(--glide) }
.info .md-action .lucide { transition: rotate .45s var(--glide) }
.info .md-action:hover .lucide { rotate: 90deg }
</style>
