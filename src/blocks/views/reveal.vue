<script setup lang="ts">
import { RotateCw } from '@lucide/vue'
import { useTemplateRef, watch } from 'vue'
import type { BlockNode } from '../../engine/model'
import { useSteps } from '../../engine/runtime'
import MarkdownText from '../../stage/MarkdownText.vue'
const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const question = useTemplateRef('question')
const answer = useTemplateRef('answer')
watch(step, (next, _, onCleanup) => {
  if (document.activeElement !== (next ? question : answer).value) return
  const frame = requestAnimationFrame(() => (next ? answer : question).value?.focus({ preventScroll: true }))
  onCleanup(() => cancelAnimationFrame(frame))
})
</script>

<template>
  <div class="reveal" :class="[block.props.effect, { turned: step }]">
    <button ref="question" type="button" class="md-tile face front" :inert="step ? true : undefined" :aria-expanded="!!step" @click="setStep(1)">
      <span class="flag">Q</span>
      <strong><MarkdownText inline :text="block.props.question" /></strong>
      <span class="hint"><RotateCw /> 点击揭晓</span>
    </button>
    <section class="md-tile face back" :inert="step ? undefined : true">
      <span class="flag">A</span>
      <div class="md-stack"><slot /></div>
      <button ref="answer" class="hint" type="button" @click="setStep(0)"><RotateCw /> 返回问题</button>
    </section>
  </div>
</template>

<style scoped>
.reveal { display: grid; perspective: 65em }
.reveal .face { grid-area: 1 / 1; min-width: 0; min-height: 13.5em; width: 100%; align-items: center; justify-content: space-between; padding: 1.55em; gap: 1.2em; text-align: center; backface-visibility: hidden }
.reveal strong { font-size: 1.5em; text-wrap: balance }
.flag { font: 700 1.22em var(--mono); width: 2.15em; height: 2.15em; border-radius: 50%; color: var(--accent-ink); background: var(--accent); display: grid; place-items: center }
.hint { color: var(--sub); display: flex; gap: .4em; align-items: center; font-size: .86em }
.hint:hover { color: var(--strong) }
.face[inert] { opacity: 0; pointer-events: none }
.back :deep(strong) { color: var(--strong); font-size: 1.3em }
.back .md-stack { width: 100% }
@media (prefers-reduced-motion: no-preference) {
  .fade .face { transition: opacity .24s }
  .flip .face { transition: transform .54s cubic-bezier(.25,.6,.25,1), opacity .01s .24s }
  .flip .back { transform: rotateY(-180deg) }
  .flip.turned .front { transform: rotateY(180deg) }
  .flip.turned .back { transform: rotateY(0) }
}
.reveal .front { background: linear-gradient(155deg,var(--wash),transparent 64%),var(--panel) }
.reveal .back { background: var(--panel); border-color: var(--wash-edge) }
.flag { box-shadow: inset 0 .07em #ffffff40, 0 .15em .66em var(--wash-edge) }
.hint { background: var(--faint); padding: .54em .97em; border-radius: var(--control-round) }
.hint .lucide { transition: rotate .42s var(--spring) }
.hint:hover .lucide, .front:hover .hint .lucide { rotate: 80deg }
.turned .back .flag { animation: stage-tick .36s .23s var(--glide) backwards }
</style>
