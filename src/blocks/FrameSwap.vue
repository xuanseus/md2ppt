<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRuntime } from '../engine/runtime'

const props = defineProps<{ index: number }>()
const { reduced } = useRuntime()
const direction = ref(1)
watch(() => props.index, (next, previous) => { direction.value = next > previous ? 1 : -1 })
</script>

<template>
  <div class="frame-swap" :style="{ '--from': direction > 0 ? '100%' : '0%', '--to': direction > 0 ? '0%' : '100%' }">
    <Transition name="frame" :css="!reduced">
      <div :key="index" class="print"><slot /></div>
    </Transition>
  </div>
</template>

<style scoped>
.frame-swap, .print { position: absolute; inset: 0 }
.print { overflow: hidden; background-color: var(--muted-panel); clip-path: inset(0 0 0 0) }
.print :deep(img) { width: 100%; height: 100%; display: block; object-fit: cover }
.frame-enter-active { transition: clip-path .58s var(--glide) }
.frame-enter-active :deep(img) { transition: scale .78s var(--glide) }
.frame-enter-from { clip-path: inset(0 var(--to) 0 var(--from)) }
.frame-enter-from :deep(img) { scale: 1.065 }
.frame-leave-active { transition: opacity .58s ease-out }
.frame-leave-to { opacity: .55 }
</style>
