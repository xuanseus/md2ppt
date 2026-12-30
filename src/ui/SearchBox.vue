<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { Search, X } from '@lucide/vue'

const props = defineProps<{ label: string; placeholder?: string; clearLabel?: string; shortcut?: string }>()
const query = defineModel<string>({ required: true })
const emit = defineEmits<{ confirm: [] }>()
const field = useTemplateRef('field')
function focus() { field.value?.focus() }
function clear() { query.value = ''; focus() }
function onKey(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'Enter') {
    // Closing a dialog restores focus. Don't activate its opener again.
    event.preventDefault()
    emit('confirm')
  } else if (event.key === 'Escape') {
    if (query.value) {
      event.preventDefault()
      clear()
    } else if (props.shortcut) field.value?.blur()
  }
}
defineExpose({ focus, clear })
</script>

<template>
  <div class="search-box" @click.self="focus">
    <Search aria-hidden="true" />
    <input ref="field" type="search" v-model="query" :aria-label="label" :placeholder="placeholder || label"
      enterkeyhint="search" @keydown="onKey">
    <button v-if="query" type="button" :aria-label="clearLabel || '清空搜索'" @click="clear"><X /></button>
    <kbd v-else-if="shortcut" aria-hidden="true">{{ shortcut }}</kbd>
  </div>
</template>
