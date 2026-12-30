<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { RotateCcw, SkipForward, Copy } from '@lucide/vue'
import { useCopy } from '../../engine/clipboard'
import { type BlockNode, bodyOf } from '../../engine/model'
import { useRuntime } from '../../engine/runtime'

const { block } = defineProps<{ block: BlockNode }>()
const chars = Array.from(bodyOf(block))
const { copy, status } = useCopy()
const runtime = useRuntime()
const at = ref(0)
const complete = computed(() => at.value === chars.length)
let timer: number | undefined
function finish() { clearInterval(timer); at.value = chars.length }
function start() {
  clearInterval(timer)
  if (runtime.reduced.value || !chars.length || runtime.cue.value < block.start) { finish(); return }
  at.value = 0
  timer = window.setInterval(() => {
    if (++at.value >= chars.length) finish()
  }, +block.props.speed)
}
watch([runtime.reduced, () => runtime.cue.value >= block.start], start, { immediate: true })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section class="writer" :class="{ paragraph: block.props.size==='paragraph' }">
    <div class="w-row">
      <span class="md-label">{{ block.props.title }}</span>
      <div class="actions">
        <button type="button" class="md-action" @click="copy(chars.join(''))">
          <Copy />{{ status === 'copied' ? '已复制' : status === 'manual' ? '请手动复制' : '复制全文' }}
        </button>
        <button type="button" class="md-action" @click="complete ? start() : finish()">
          <RotateCcw v-if="complete" /><SkipForward v-else />{{ complete ? '重播' : '跳过' }}
        </button>
      </div>
    </div>
    <div class="line" :class="{ complete }"><span class="sr-only">{{ chars.join('') }}</span>
      <div aria-hidden="true">{{ chars.slice(0,at).join('') }}<i /><span>{{ chars.slice(at).join('') }}</span></div>
    </div>
  </section>
</template>

<style scoped>
.writer { padding: 1em; display: grid; gap: 1.2em }
.writer.paragraph { padding: .55em 0; gap: .7em }
.paragraph .line { font-size: min(5.2cqw,1.68em); letter-spacing: -.028em; font-weight: 620; line-height: 1.55 }
.line { font-weight: 730; font-size: clamp(1.6em,8cqw,3.3em); line-height: 1.45; letter-spacing: -.05em; white-space: pre-wrap }
.line div span { visibility: hidden }
i { display: inline-block; width: .085em; margin-right: -.085em; height: 1em; vertical-align: -.1em; background: var(--accent); animation: blink .85s step-end 8 }
.actions { display: flex; gap: .5em; font-size: .85em }
@keyframes blink { 50% { opacity: 0 } }
.writer .w-row { border-bottom: 1px solid var(--hairline); padding-bottom: .78em }
.writer .md-label { margin: 0; letter-spacing: .1em }
.line i { border-radius: 1em; transition: opacity .28s, height .32s var(--glide), width .32s var(--glide) }
.line.complete i { animation: none; width: .32em; height: .09em; margin: 0 -.32em 0 0; vertical-align: baseline }
.line div { text-wrap: pretty }
</style>
