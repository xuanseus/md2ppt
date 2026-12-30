<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { ref, computed } from 'vue'
import { Plus, Undo2 } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { rowsOf, hue, percent, num } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const rows = rowsOf(block)
const votes = ref(rows.map(([,base])=>Math.max(0,Math.round(num(base)))))
const history = ref<number[]>([])
const total = computed(() => votes.value.reduce((n,v)=>n+v,0))
function vote(i: number) { votes.value[i]++; history.value.push(i) }
function undo() {
  const i = history.value.pop()
  if (i !== undefined) votes.value[i]--
}
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="block.props.title"><small>本机计票 · {{ total }} 票</small></WidgetHead>
    <div class="w-list" data-stagger>
      <button v-for="([label],i) in rows" :key="i" type="button" class="w-choice" :class="{ last:history.at(-1)===i }" @click="vote(i)">
        <strong>{{ label }}</strong>
        <span class="w-bar"><i :style="{ width:(total ? votes[i]*100/total : 0)+'%',background:hue(i) }" /></span>
        <span class="ratio" v-shift:value="votes[i]">{{ votes[i] }} · {{ total?percent(votes[i],total):'0%' }}</span><Plus />
      </button>
    </div>
    <div class="w-row">
      <small class="w-note">每点击一次，选项增加一票</small>
      <button type="button" class="md-action" :disabled="!history.length" @click="undo"><Undo2 /> 撤回一票</button>
    </div>
  </section>
</template>

<style scoped>
.w-choice { padding: .88em 1.15em; width: 100% }
.w-choice strong { min-width: 5em; max-width: 45% }
.ratio { font-size: .93em; text-align: right; min-width: 6em }
.w-choice svg { color: var(--strong) }
.w-choice.last { background-color: var(--wash); border-color: var(--wash-edge) }
.w-choice .w-bar { height: .68em }
.w-choice svg.lucide { border-radius: 50%; padding: .35em; width: 1.94em; height: 1.94em; background: var(--faint); transition: scale .2s var(--spring) }
.w-choice:hover svg.lucide { background: var(--accent); color: var(--accent-ink) }
.w-choice:active svg { scale: .8 }
.ratio { font-variant-numeric: tabular-nums; font-weight: 630 }
@container (width < 24em) {
  .w-list .w-choice { display: grid; grid-template-columns: minmax(0,1fr) auto auto; gap: .38em .6em; padding: .65em .86em }
  .w-list .w-bar { grid-area: 2/1/3/-1; height: .42em }
  .w-list .w-choice strong { max-width: 100%; min-width: 0 }
  .w-list .ratio { min-width: 0; font-size: .84em }
}
</style>
