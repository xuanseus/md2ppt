<script setup lang="ts">
import StepControls from './StepControls.vue'
defineProps<{ title?: string; step?: number; count?: number }>()
defineEmits<{ change: [n:number] }>()
</script>

<template>
  <header v-if="title || count || $slots.default" class="w-head">
    <h2 v-if="title">{{ title }}</h2>
    <slot />
    <StepControls v-if="count" :step="step || 0" :count="count" @change="$emit('change',$event)" />
  </header>
</template>
