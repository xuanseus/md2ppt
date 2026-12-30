<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { computed, ref } from 'vue'
import { Check, RotateCcw } from '@lucide/vue'
import { itemsOf, type BlockNode } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'
const { block } = defineProps<{ block: BlockNode }>()
const tasks = itemsOf(block).map(text => ({
  checked: /^\[[xX]\]\s*/.test(text),
  text: text.replace(/^\[[ xX]\]\s*/, ''),
}))
const initial = () => tasks.map(t => t.checked)
const checked = ref(initial())
const count = computed(() => checked.value.filter(Boolean).length)
</script>

<template>
  <section class="md-tile todo">
    <header>
      <h2>{{ block.props.title || '任务清单' }}</h2>
      <output v-shift:value="count" :class="{ complete:tasks.length && count===tasks.length }" aria-label="已完成">{{ count }} / {{ tasks.length }}</output>
      <button type="button" class="md-action" aria-label="还原清单" @click="checked = initial()"><RotateCcw /></button>
    </header>
    <template v-if="tasks.length">
      <div class="track"><div :style="{ transform: 'scaleX('+count/tasks.length+')' }" /></div>
      <ul data-stagger>
        <li v-for="(item,i) in tasks" :key="i">
          <label @click.stop>
            <input v-model="checked[i]" type="checkbox">
            <span><Check v-if="checked[i]" aria-hidden="true" /></span>
            <MarkdownText inline :text="item.text" />
          </label>
        </li>
      </ul>
    </template>
    <p v-else class="md-fallback">用 - [ ] 添加一条任务</p>
  </section>
</template>

<style scoped>
header, label { display: flex; align-items: center; gap: .85em; position: relative }
header { flex-wrap: wrap }
header output { margin-left: auto; color: var(--strong); font-family: var(--mono) }
header button { font-size: .75em; padding: .5em }
.track { height: .35em; margin-bottom: .75em; background: var(--rule); border-radius: 1em; overflow: hidden }
.track div { height: 100%; background: var(--accent); transform-origin: left; transition: transform .36s cubic-bezier(.2,.75,.2,1) }
ul { list-style: none }
li+li { border-top: 1px solid var(--rule) }
label { padding: .72em .25em; cursor: pointer }
label > span:first-of-type { pointer-events: none; width: 1.32em; height: 1.32em; border-radius: .37em; flex: none; border: .12em solid var(--sub); display: grid; place-items: center; transition: background .18s }
input { position: absolute; z-index: 1; opacity: 0; width: 1.4em; height: 1.4em; cursor: pointer }
input:focus-visible + span { outline: .15em solid var(--strong); outline-offset: .2em }
input:checked + span { border-color: var(--accent); background: var(--accent); color: var(--accent-ink) }
input:checked ~ .md-prose { color: var(--sub); text-decoration: line-through; text-decoration-color: var(--strong) }
label:hover > span:first-of-type { border-color: var(--accent) }
label svg.lucide { width: 1em; height: 1em; stroke-width: 3; animation: appear-up .18s both }
header output { font-size: .92em; background: var(--wash); padding: .23em .7em; border-radius: var(--control-round) }
header output.complete { color: var(--good); background: color-mix(in srgb,var(--good) 11%,transparent) }
.todo .track { margin-bottom: .32em; height: .28em }
ul label { border-radius: .64em; padding: .5em .7em; transition: background-color .24s }
ul label:hover { background: var(--faint) }
ul input + span { border-radius: 50% }
ul input:checked + span { animation: stage-tick .33s var(--glide) }
ul input:checked ~ .md-prose { text-decoration-thickness: .08em }
.resizable .todo { background: none; border: 0; padding: .6em .15em; box-shadow: none }
.resizable .todo label { padding-inline: .3em }
.resizable .todo :deep(.md-prose) { text-wrap: balance }
@container (width < 16em) {
  .resizable .todo h2 { font-size: 1.1em }
  .resizable .todo header { gap: .52em }
  .resizable .todo output { font-size: .8em; padding-inline: .5em }
}
</style>
