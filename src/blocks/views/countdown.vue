<script setup lang="ts">
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { autoplayHold, useRuntime } from '../../engine/runtime'
import { createCountdownAlarm } from '../countdownAlarm'
import { BellRing, Pause, Play, RotateCcw, Timer } from '@lucide/vue'
import { bodyOf, type BlockNode } from '../../engine/model'
import MarkdownText from '../../stage/MarkdownText.vue'

const { block } = defineProps<{ block: BlockNode }>()
const total = +block.props.seconds * 1000
const remaining = ref(total)
const running = ref(false)
const seconds = computed(() => Math.ceil(remaining.value / 1000))
const pad = (n: number) => String(n).padStart(2, '0')
const { reduced, thumbnail } = useRuntime()
const hold = inject(autoplayHold, undefined)
const owner = Symbol('countdown')
const alarm = createCountdownAlarm()
const display = (s: number) => pad(Math.floor(s / 60)) + ':' + pad(s % 60)
const clock = computed(() => display(seconds.value))
const previous = ref('')
// The old face is painted by CSS. Only the current time is exposed to readers.
watch(seconds, (next, old) => { previous.value = next < old && !reduced.value ? display(old) : '' })
let timer: number | undefined
let deadline = 0
function stop() {
  clearInterval(timer)
  running.value = false
  hold?.(owner, false)
}
function cancel() { stop(); alarm.silence() }
function tick() {
  if (!running.value) return
  remaining.value = Math.max(0, deadline - performance.now())
  if (!remaining.value) {
    stop()
    alarm.ring()
  }
}
function toggle() {
  if (thumbnail) return
  if (running.value) {
    tick()
    if (running.value) cancel()
    return
  }
  if (!remaining.value) remaining.value = total
  hold?.(owner, true)
  alarm.arm()
  deadline = performance.now() + remaining.value
  running.value = true
  timer = window.setInterval(tick, 100)
}
function reset() { cancel(); remaining.value = total }
onBeforeUnmount(cancel)
</script>
<template>
  <section class="md-tile clock" data-interactive>
    <header>
      <Timer v-if="seconds" aria-hidden="true" /><BellRing v-else class="bell" aria-hidden="true" />
      <h2><span role="status">{{ seconds ? block.props.title || '计时器' : '时间到' }}</span></h2>
    </header>
    <MarkdownText v-if="bodyOf(block)" :text="bodyOf(block)" />
    <div class="digits" role="timer" :aria-label="clock" :class="{ finished: !seconds, final: seconds <= 10, running }">
      <template v-for="(digit,i) in clock" :key="i + '-' + digit">
        <span v-if="digit===':'" class="colon" aria-hidden="true">:</span>
        <span v-else class="drum" aria-hidden="true" :data-last="previous[i]"
          :class="{ rolling: !reduced && previous && previous[i]!==digit }"><b>{{ digit }}</b></span>
      </template>
    </div>
    <div class="track"><i :style="{ transform: 'scaleX(' + (remaining/total) + ')' }" /></div>
    <footer>
      <button type="button" class="md-action primary" @click="toggle">
        <Pause v-if="running" /><Play v-else />{{ running ? '暂停' : remaining === total ? '开始' : seconds ? '继续' : '再来一次' }}
      </button>
      <button type="button" class="md-action" @click="reset"><RotateCcw /> 归零重置</button>
    </footer>
  </section>
</template>
<style scoped>
.clock { text-align: center; gap: 1.05em; padding: 2em }
header,footer { display: flex; align-items: center; justify-content: center; gap: .72em; flex-wrap: wrap }
header svg.lucide { color: var(--accent); width: 1.6em; height: 1.6em }
header svg.bell { color: #ff5057 }
.md-prose { color: var(--sub) }
.track { width: 75%; height: .34em; background: var(--rule); border-radius: .4em; overflow: hidden; margin: .25em auto .7em }
.track i { display: block; height: 100%; background: var(--accent); transform-origin: left; transition: transform .1s linear }
footer { font-size: .94em }
.md-action.primary { background: var(--accent); color: var(--accent-ink); border-color: transparent; font-weight: 650; min-width: 7.5em }
.md-action.primary:hover:enabled { color: var(--accent-ink); background-color: var(--accent); border-color: transparent; filter: brightness(1.08) }
.clock { background: radial-gradient(ellipse at 50% 60%,var(--wash),transparent 63%),var(--panel) }
.digits {
  display: flex; align-items: center; justify-content: center; gap: .053em;
  font: 680 min(20cqw,6.4em)/1 var(--sans); font-variant-numeric: tabular-nums;
  color: #fffaf3; user-select: none; font-kerning: none;
}
.drum {
  position: relative; flex: 0 0 .78em; height: 1.12em; overflow: hidden; border-radius: .14em;
  background: linear-gradient(#34343a,#25252a 48%,#1f1f24 50%,#323237);
  perspective: 2.6em; isolation: isolate;
  box-shadow: inset 0 1px 1px #ffffff30,inset 0 -2px 3px #0005,0 .05em .12em #0003;
}
.drum::before, .drum b {
  position: absolute; inset: 0; display: grid; place-items: center; font: inherit;
  text-shadow: 0 1px 2px #0004; backface-visibility: hidden;
}
.drum::after {
  content: ''; position: absolute; inset: 50% 0 auto; height: max(1px,.022em);
  background: #05050899; box-shadow: 0 1px #ffffff1f; pointer-events: none;
}
.colon {
  width: .25em; color: transparent;
  background: radial-gradient(circle at 50% 32%,var(--dots, var(--accent)) .055em,transparent .065em),
    radial-gradient(circle at 50% 68%,var(--dots, var(--accent)) .055em,transparent .065em);
}
.digits.final { color: #ff5057; --dots: #ff5057 }
@media (prefers-reduced-motion: no-preference) {
  .drum.rolling::before { content: attr(data-last); animation: drum-leave .36s cubic-bezier(.3,.05,.15,1) both }
  .drum.rolling b { animation: drum-enter .36s cubic-bezier(.3,.05,.15,1) both }
}
@keyframes drum-leave {
  from { transform: translateY(0) rotateX(0) }
  to { transform: translateY(100%) rotateX(-62deg); opacity: .35 }
}
@keyframes drum-enter {
  from { transform: translateY(-100%) rotateX(62deg); opacity: .35 }
  to { transform: translateY(0) rotateX(0) }
}
</style>
