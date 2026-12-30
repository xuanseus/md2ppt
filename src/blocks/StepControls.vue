<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import { vShift } from '../engine/feedback'

defineProps<{ step: number; count: number }>()
defineEmits<{ change: [value: number] }>()
</script>
<template>
  <div v-if="count > 0" class="step-controls" role="group" aria-label="讲解步骤">
    <button class="md-action" type="button" aria-label="上一步" :disabled="!step" @click="$emit('change', step - 1)"><ArrowLeft /></button>
    <span aria-live="polite" aria-atomic="true">
      <b v-shift:value="step">{{ step + 1 }}</b> / {{ count + 1 }}
      <i aria-hidden="true" :style="{ '--progress': (step+1)/(count+1) }" />
    </span>
    <button class="md-action" type="button" aria-label="下一步" :disabled="step >= count" @click="$emit('change', step + 1)"><ArrowRight /></button>
  </div>
</template>
<style scoped>
.step-controls {
  display: flex; width: fit-content; align-items: center; gap: .55em; padding: .2em; border-radius: 5em;
  border: 1px solid var(--rule); font-size: .84em; color: var(--sub); flex: none;
  background: linear-gradient(160deg, var(--shine), transparent 58%), var(--faint);
  box-shadow: inset 0 1px var(--shine), 0 .15em .55em #00000008;
}
.step-controls span { min-width: 2.7em; text-align: center; white-space: nowrap; line-height: 1.2; font-size: .93em }
.step-controls b { display: inline-block; color: var(--ink); font-weight: 700 }
.step-controls i { display: block; background: var(--rule); height: .14em; margin-top: .2em; border-radius: 1em; overflow: hidden }
.step-controls i::before { content: ''; display: block; height: 100%; background: var(--accent); transform: scaleX(var(--progress)); transform-origin: left; transition: transform .35s var(--glide) }
.step-controls .md-action { padding: .3em; border-radius: 50%; background: transparent; border-color: transparent }
.step-controls .md-action:last-child:enabled { background: var(--accent); color: var(--accent-ink); box-shadow: inset 0 1px #ffffff47,0 .12em .32em #0001 }
.step-controls .md-action:enabled:hover { box-shadow: inset 0 0 0 1px var(--strong) }
</style>
