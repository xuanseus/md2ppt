<script setup lang="ts">
import { vShift } from '../../engine/feedback'
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { FileCode2, Copy, Check } from '@lucide/vue'
import { codeOf, focusGroups } from '../data'
import type { BlockNode } from '../../engine/model'
import { useSteps, useRuntime } from '../../engine/runtime'
import { useCopy } from '../../engine/clipboard'
import { plainLines, highlight } from '../../engine/highlight'
import StepControls from '../StepControls.vue'

const { block } = defineProps<{ block: BlockNode }>()
const { lang, code } = codeOf(block)
const { step, setStep } = useSteps(block)
const { thumbnail } = useRuntime()
const groups = focusGroups(block)
const notes = (block.props.notes || '').split('|').map(text => text.trim())
const active = computed(() => groups[step.value])
const lines = shallowRef(plainLines(code))
const pre = useTemplateRef('pre')
const { copy, status } = useCopy()
onMounted(async () => { if (!thumbnail) lines.value = await highlight(code, lang) })

function selectCode() {
  if (!pre.value) return
  const range = document.createRange()
  range.selectNodeContents(pre.value)
  const selection = window.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
}
</script>

<template>
  <section class="md-tile code-demo">
    <header>
      <FileCode2 aria-hidden="true" />
      <span>{{ block.props.title || lang }}</span>
      <button type="button" @click="copy(code, selectCode)" aria-label="复制代码">
        <Check v-if="status === 'copied'" /><Copy v-else />
        {{ status === 'copied' ? '已复制' : status === 'manual' ? '请手动复制' : '复制' }}
      </button>
    </header>
    <pre ref="pre"><code><span v-for="(tokens, i) in lines" :key="i" class="source-line"
      :class="{ focus: active?.has(i + 1), quiet: active && !active.has(i + 1) }" :data-line="i+1"><span
        v-for="(token,j) in tokens" :key="j" :style="{ color: token.color }">{{ token.content }}</span>{{ i + 1 < lines.length ? '\n' : '' }}</span></code></pre>
    <footer v-if="block.count || notes[step]">
      <span v-shift:value="step" aria-live="polite">{{ notes[step] || '代码讲解' }}</span>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </footer>
  </section>
</template>

<style scoped>
.code-demo { overflow: clip; padding: 0; gap: 0; background: #15171b; color: #f5f6fa; --sub: #bfc3cb; --ink: #f5f6fa; --rule: #ffffff22; --faint: #ffffff0d }
header, footer, header button { display: flex; align-items: center; gap: .58em; color: var(--sub); font-size: .86em }
header, footer { padding: 1em 1.35em; border-bottom: 1px solid var(--rule) }
header { font-family: var(--mono) }
header button { margin-left: auto; font: inherit; font-family: var(--sans) }
header button:hover { color: white }
footer { justify-content: space-between; border: 0; border-top: 1px solid var(--rule); padding-block: .65em }
pre { position: relative; padding-block: 1em; white-space: pre-wrap; overflow-wrap: anywhere; font: .96em/1.78 var(--mono) }
code { font: inherit; display: block; width: 100% }
.source-line { display: block; padding: 0 1.35em; border-left: .19em solid transparent; min-height: 1.78em; transition: opacity .24s,background-color .24s }
.source-line::before { content: attr(data-line); display: inline-block; width: 2ch; text-align: end; margin-right: 1.4em; color: #9da6b2; user-select: none }
.source-line.quiet { opacity: .7 }
.source-line { position: relative; isolation: isolate; transition: opacity .34s, border-color .26s }
.source-line.focus::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg,var(--wash),transparent); transform-origin: left; animation: stage-scan .44s var(--glide) backwards }
.source-line.focus::before { color: #fff; font-weight: 700 }
.code-demo { --shine: #ffffff13; --hairline: #ffffff25 }
header { background: #202329; padding-block: .8em }
header > svg { color: color-mix(in srgb, var(--accent) 65%, white) }
header button { background-color: #ffffff0d; padding: .36em .83em; border-radius: 1.8em }
footer { background: #191b20 }
footer > span { display: flex; align-items: center; gap: .68em; color: #eceef5; font-size: 1.02em }
footer > span::before { content: ''; width: .62em; height: .62em; flex: none; border-radius: 50%; background-color: var(--accent) }
.focus { background: color-mix(in srgb, var(--accent) 14%,transparent); border-color: var(--accent) }
@container (width < 31em) {
  .code-demo { font-size: .81em }
  .source-line { padding-inline: .75em }
  .source-line::before { margin-right: .8em }
}
.md-grid .code-demo pre { flex: 1; align-content: center }
</style>
