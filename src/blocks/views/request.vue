<script setup lang="ts">
import { Server, ArrowRight } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'

const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
</script>

<template>
  <section class="md-tile request">
    <div class="w-row">
      <div class="w-line"><span class="verb">{{ block.props.method }}</span><code>{{ block.props.path }}</code></div>
      <button type="button" class="w-primary" :disabled="!block.count" @click="setStep(step?0:1)">{{ step?'清除响应':'模拟发送' }} <ArrowRight /></button>
    </div>
    <div class="transfer" aria-hidden="true"><i v-if="step" /></div>
    <div class="w-grid2">
      <div v-for="(panel,i) in block.panels.slice(0,2)" :key="i" class="w-panel" :class="{ replied:i && step }">
        <div class="w-row">
          <b>{{ panel.title }}</b>
          <small v-if="i===1 && step" :class="Number(block.props.status)>=400?'w-bad':'w-ok'">{{ block.props.status }}</small>
        </div>
        <div v-if="!i || step" class="w-col w-fade"><slot name="panel" :panel="panel" /></div>
        <div v-else class="waiting"><Server /> 等待请求</div>
      </div>
    </div>
    <p class="w-note">本地模拟 · 不发送网络请求</p>
  </section>
</template>

<style scoped>
.verb { padding: .38em .68em; background: color-mix(in srgb,var(--good) 15%,transparent); border-radius: .44em; color: var(--good); font: 600 .87em var(--mono) }
code { color: var(--ink); font-size: .97em }
.w-panel { min-height: 10.8em; position: relative; display: flex; flex-direction: column; gap: .85em }
.w-panel > .w-col { font-size: .89em }
.waiting { display: grid; place-content: center; gap: .62em; justify-items: center; flex: 1; color: var(--sub); font-size: .9em }
.waiting svg.lucide { width: 1.64em; height: 1.64em }
.request { gap: .88em }
.transfer { height: .14em; background: var(--hairline); position: relative; border-radius: 1em; overflow: hidden }
.transfer i { position: absolute; inset: 0; background: linear-gradient(90deg,var(--wash),var(--accent)); transform-origin: left; animation: stage-scan .46s var(--glide) backwards }
.w-panel { border: 1px solid var(--hairline); background: var(--muted-panel) }
.replied { border-color: var(--wash-edge); transition: border-color .25s .2s }
.replied .w-col { animation-delay: .22s }
.replied small { padding: .18em .68em; background: var(--faint); border-radius: 2em; animation: stage-tick .36s .24s var(--glide) backwards }
.verb { border-radius: .8em }
@container (width < 25em) {
  .md-grid > .md-node > .request { padding: 1em; gap: .7em }
  .md-grid .request .w-grid2 { gap: .7em }
  .md-grid .request .w-panel { min-height: 8.2em; padding-block: .65em; gap: .58em }
  .md-grid .request .w-panel:nth-child(2) { min-height: 10.7em }
}
</style>
