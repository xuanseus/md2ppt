<script setup lang="ts">
import { ref, computed } from 'vue'
import { Check } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { questionOf } from '../data'
import MarkdownText from '../../stage/MarkdownText.vue'
import WidgetHead from '../WidgetHead.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { question,choices,note } = questionOf(block)
const correct = [...new Set(block.props.answer.toUpperCase().match(/[A-Z]/g) || [])]
const selected = ref<string[]>([])
const submitted = ref(false)
const letter = (n: number) => String.fromCharCode(65+n)
const success = computed(() => selected.value.length === correct.length && correct.every(k=>selected.value.includes(k)))
function reset() { selected.value=[]; submitted.value=false }
</script>

<template>
  <section class="md-tile">
    <WidgetHead :title="question"><small>多选题</small></WidgetHead>
    <div class="w-grid2" data-stagger>
      <label v-for="(item,i) in choices" :key="i" class="w-choice"
        :class="{ active:selected.includes(letter(i)), answer:submitted&&correct.includes(letter(i)),
          missed:submitted && selected.includes(letter(i)) && !correct.includes(letter(i)) }">
        <input v-model="selected" type="checkbox" :value="letter(i)" :disabled="submitted">
        <b>{{ letter(i) }}</b>{{ item }}
        <Check v-if="submitted && correct.includes(letter(i))" />
      </label>
    </div>
    <div class="w-row">
      <p role="status" v-if="submitted" :class="success?'w-ok':'w-bad'">{{ success ? '选择正确' : '正确选项为 '+correct.join('、') }}</p>
      <span v-else class="w-note">已选 {{ selected.length }} 项</span>
      <button type="button" class="w-primary" :disabled="!selected.length" @click="submitted ? reset() : submitted=true">{{ submitted?'再试一次':'提交答案' }}</button>
    </div>
    <MarkdownText v-if="submitted && note" :text="note" />
  </section>
</template>

<style scoped>
label { cursor: pointer; font-size: .95em }
input { cursor: pointer; width: 1.1em; height: 1.1em; flex: none; accent-color: var(--accent) }
label.answer { color: var(--good); border-color: var(--good); background: color-mix(in srgb,var(--good) 11%,transparent) }
label svg { margin-left: auto }
.w-grid2 .w-choice { min-height: 3.54em; gap: .6em }
.w-grid2 .w-choice input { width: 1.05em; height: 1.05em; font-size: inherit; accent-color: var(--accent) }
.w-grid2 .w-choice.answer { background: color-mix(in srgb,var(--good) 12%,transparent); border-color: var(--good); color: var(--good) }
.w-grid2 .w-choice.missed { color: var(--bad); background: color-mix(in srgb,var(--bad) 10%,transparent); border-color: var(--bad) }
.w-choice.active b, .w-choice.answer svg { animation: stage-tick .34s var(--glide) }
[role=status] { animation: stage-settle .32s var(--glide) backwards }
</style>
