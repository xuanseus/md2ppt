<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { Copy, Check } from '@lucide/vue'
import { useCopy } from '../../engine/clipboard'
import { transcript } from '../data'
import { type BlockNode } from '../../engine/model'
import { useRuntime, useSteps } from '../../engine/runtime'
import StepControls from '../StepControls.vue'
const { block } = defineProps<{ block: BlockNode }>()
const { step, setStep } = useSteps(block)
const runtime = useRuntime()
const { copy, status } = useCopy()
const lines = transcript(block)
const current = computed(() => Array.from(lines[step.value].command))
const length = ref(0)
let timer: ReturnType<typeof setTimeout>

function finish() {
  clearTimeout(timer)
  length.value = current.value.length
}
function play() {
  clearTimeout(timer)
  status.value = 'idle'
  length.value = 0
  if (runtime.reduced.value || !+block.props.speed || !current.value.length || runtime.cue.value < block.start) {
    finish()
    return
  }
  const interval = Math.min(+block.props.speed, 3800 / current.value.length)
  function tick() {
    length.value++
    if (length.value < current.value.length) timer = setTimeout(tick, interval)
  }
  tick()
}
watch([step, runtime.reduced, () => runtime.cue.value >= block.start], play, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))
</script>
<template>
  <section class="md-tile terminal" :class="{ 'single-command': lines.length === 1 }">
    <header><i aria-hidden="true" /><span>{{ block.props.title || 'Terminal' }}</span>
      <button type="button" class="copy" aria-label="复制当前命令" title="复制当前命令" @click="copy(lines[step].command)">
        <Check v-if="status==='copied'" /><Copy v-else />
        <span aria-live="polite">{{ status==='copied' ? '已复制' : '复制' }}</span>
      </button>
    </header>
    <div class="stream">
      <div v-for="(line, i) in lines.slice(0, step + 1)" :key="i" :class="{ current:i===step }">
        <div class="cmd"><b>$</b> {{ i === step ? current.slice(0, length).join('') : line.command }}<span v-if="i === step" class="cursor" /></div>
        <pre v-if="i < step || length === current.length">{{ line.output.join('\n') }}</pre>
      </div>
    </div>
    <footer data-dock-clearance>
      <button v-if="length < current.length" type="button" @click="finish">跳过打字</button>
      <span v-else>{{ status==='manual' ? '请选中命令手动复制' : '模拟输出' }}</span>
      <StepControls :step="step" :count="block.count" @change="setStep" />
    </footer>
  </section>
</template>
<style scoped>
.terminal { background: #15171b; color: #f1f3fa; --sub: #b7bcc7; --ink: #eef0f4; --rule: #ffffff24; --faint: #ffffff0b; padding: 0; gap: 0; overflow: hidden }
header, footer { display: flex; align-items: center; justify-content: space-between; color: var(--sub); font-size: .84em; padding: .85em 1.5em; gap: 1em }
header { border-bottom: 1px solid var(--rule); font-family: var(--mono); background: #202226 }
header i { border-radius: 100%; width: .78em; height: .78em; background: #ff695c; box-shadow: 1.28em 0 #fcc355, 2.56em 0 #50c888 }
header > span { margin-left: 2.56em }
.copy { display: inline-flex; align-items: center; gap: .4em; font-family: var(--sans); white-space: nowrap }
.copy:hover { color: white }
.stream { flex: 1; min-height: 13em; padding: 1.25em 1.45em; font: 1em/1.7 var(--mono) }
.cmd, pre { white-space: pre-wrap; overflow-wrap: anywhere; font: inherit }
pre { color: var(--sub); margin-bottom: .75em }
b { color: #6bdaa4; margin-right: .4em }
.cursor { display: inline-block; vertical-align: middle; margin-left: .2em; width: .52em; height: 1.08em; background: #6bdaa4 }
footer { border-top: 1px solid var(--rule); padding-block: .6em }
@container (width < 24em) {
  .terminal { font-size: .82em }
  .stream { min-height: 8em; padding-inline: 1em }
  header { padding-inline: .85em; gap: .4em }
}
.terminal { --shine: #ffffff13; --hairline: #ffffff25 }
header { background: linear-gradient(165deg,#252930,#1d2025) }
header i { width: .67em; height: .67em }
.copy { padding: .36em .7em; background: #ffffff0d; border-radius: 2em }
.stream > div { padding-left: .85em; border-left: .12em solid #ffffff18; transition: border-color .25s }
.stream > .current { border-color: #6bdaa4 }
.stream pre { margin-top: .16em; color: #c6cbd5; font-size: .94em; animation: stage-settle .32s var(--glide) backwards }
.cursor { width: .29em; animation: terminal-blink .95s step-end 4 }
@keyframes terminal-blink { 50% { opacity: .22 } }
.md-grid .terminal.single-command .stream { min-height: 9.5em }
</style>
