<script setup lang="ts">
import { vTravel } from '../../engine/feedback'
import { ref } from 'vue'
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { hue } from '../helpers'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const columns = block.panels.map(p=>p.title)
const tasks = ref(block.panels.flatMap((panel,column) => panel.children.filter(n=>n.kind==='markdown')
  .flatMap(n=>n.text.split('\n').filter(s=>s.trim()).map(s=>({title:s.replace(/^[-*] /,''),column})))))
const count = (index: number) => tasks.value.filter(t=>t.column===index).length
</script>

<template>
  <section>
    <WidgetHead :title="block.props.title"><small>{{ tasks.length }} 项任务</small></WidgetHead>
    <div class="w-responsive board" v-travel="tasks.map(t=>t.column).join(',')" data-stagger>
      <div v-for="(label,c) in columns" :key="c" class="lane" :style="{ '--lane':hue(c) }">
        <div class="w-line"><i :style="{ background:hue(c) }"/><strong>{{ label }}</strong><span>{{ count(c) }}</span></div>
        <template v-for="(task,i) in tasks" :key="i">
          <div class="task" v-if="task.column===c" :data-travel="i">
            <strong>{{ task.title }}</strong>
            <div class="w-row">
              <button type="button" :aria-label="'左移'+task.title" :disabled="c===0" @click="task.column--"><ArrowLeft /></button>
              <button type="button" :aria-label="'右移'+task.title" :disabled="c===columns.length-1" @click="task.column++"><ArrowRight /></button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.board { margin-top: 1.2em; align-items: stretch; gap: 1.2em }
.lane { min-height: 10em; border-top: .14em solid var(--lane); padding-top: .85em }
.lane i { width: .62em; height: .62em; border-radius: 50%; box-shadow: 0 0 0 .2em color-mix(in srgb,var(--lane) 18%,transparent) }
.lane .w-line { padding-inline: .23em; gap: .72em }
.lane span { color: var(--sub); margin-left: auto; padding: .12em .68em; border-radius: 1em; background: var(--faint); font-size: .85em }
.task { position: relative; padding: 1em 1.08em .75em; font-size: .94em; border-radius: min(var(--tile-radius),.92em); background: var(--panel); border: 1px solid var(--hairline); margin-top: .82em; box-shadow: var(--elevation) }
.task strong { font-weight: 570 }
.task .w-row { margin-top: .8em; gap: .3em; justify-content: end }
button { display: grid; place-items: center; border-radius: 50%; min-width: 2em; min-height: 2em; color: var(--ink); background: var(--faint); transition: background .2s, scale .25s var(--spring) }
button:hover:enabled { background: var(--wash); color: var(--strong) }
button:active { scale: .86 }
button:disabled { opacity: .3 }
@container (width < 20em) {
  .lane { min-height: 0 }
  .task { display: flex; align-items: center; justify-content: space-between; gap: .4em }
  .task .w-row { margin: 0; flex-wrap: nowrap }
}
</style>
