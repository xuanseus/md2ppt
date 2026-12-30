<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, X, RotateCcw } from '@lucide/vue'
import { type BlockNode } from '../../engine/model'
import { questionOf } from '../data'
import MarkdownText from '../../stage/MarkdownText.vue'
const { block } = defineProps<{ block: BlockNode }>()
const { choices, correct, question, note } = questionOf(block)
const selected = ref(-1)
const success = computed(() => selected.value === correct)
const valid = correct >= 0 && correct < choices.length
</script>

<template>
  <section class="md-tile quiz">
    <h2><MarkdownText inline :text="question || '选择正确答案'" /></h2>
    <p v-if="!valid" class="md-fallback">请用列表添加选项，并设置正确答案字母</p>
    <div v-else class="answers" data-stagger>
      <button v-for="(option, i) in choices" :key="i" type="button" :aria-pressed="selected === i"
        :class="{ right: i === selected && success, wrong: i === selected && !success }"
        @click="selected = i">
        <b>{{ String.fromCharCode(65+i) }}</b>
        <MarkdownText inline :text="option" />
        <component :is="success ? Check : X" v-if="i === selected" aria-hidden="true" />
      </button>
    </div>
    <footer v-if="valid">
      <div role="status" aria-live="polite">
        <p v-if="selected < 0">请选择一项</p>
        <p v-else-if="success" class="right">回答正确！<MarkdownText v-if="note" inline :text="note" /></p>
        <p v-else class="wrong">再想一想，可以重新选择。</p>
      </div>
      <button type="button" class="retry" :disabled="selected < 0" @click="selected = -1"><RotateCcw /> 重答</button>
    </footer>
  </section>
</template>

<style scoped>
.quiz { gap: 1.1em }
.quiz h2 .md-prose { line-height: 1.35 }
.answers { display: grid; gap: .55em }
.answers button { display: flex; align-items: center; text-align: start; gap: .9em; background: var(--faint); padding: .58em .8em; border-radius: .7em; border: 1px solid transparent; transition: background-color .2s, border-color .2s }
.answers button:hover { border-color: var(--accent) }
.answers b { display: grid; place-items: center; font: 650 .9em var(--mono); background: var(--panel); border-radius: .46em; width: 2.1em; height: 2.1em; flex: none }
.answers .lucide { margin-left: auto }
.right { color: var(--good) }
.wrong { color: var(--bad) }
.answers [aria-pressed=true] { background: color-mix(in srgb,currentColor 10%,transparent); border-color: currentColor }
footer { display: flex; gap: 1.2em; justify-content: space-between; align-items: center; color: var(--sub); font-size: .88em }
.retry { display: flex; gap: .5em; align-items: center; flex: none; padding: .3em .5em }
.retry:disabled { opacity: .4 }
.retry:hover:not(:disabled) { color: var(--ink) }
@media (prefers-reduced-motion:no-preference) {
  .answers .right .lucide { animation: answer-check .32s cubic-bezier(.28,1.7,.54,1) }
  .answers .wrong { animation: answer-miss .23s }
  footer .right,footer .wrong { animation: appear-up .25s }
}
@keyframes answer-check { from { transform: scale(.35) } }
@keyframes answer-miss { 35% { translate: -.2em } 70% { translate: .2em } }
.quiz { gap: 1.16em }
.quiz h2 { font-size: 1.45em; letter-spacing: -.025em }
.answers button { border-color: var(--hairline); border-radius: min(var(--control-round), .86em); padding: .66em .84em; gap: .88em }
.answers button:not([aria-pressed=true]):hover { background: var(--wash); border-color: var(--wash-edge) }
.answers button b { border-radius: 50%; background: var(--muted-panel); border: 1px solid var(--hairline) }
.answers button[aria-pressed=true] b { animation: stage-tick .32s var(--glide); border-color: currentColor }
.answers button .lucide { margin-left: auto }
.quiz footer { border-top: 1px solid var(--hairline); padding-top: .86em }
.retry { min-height: 2.25em; border-radius: var(--control-round); padding-inline: .75em; background: var(--faint) }
</style>
