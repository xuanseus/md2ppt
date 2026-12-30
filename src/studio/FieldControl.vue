<script setup lang="ts">
import { computed } from 'vue'
import { ChevronDown } from '@lucide/vue'
import type { Field } from '../engine/model'

const props = defineProps<{ field: Field; fieldKey: string; value: string }>()
const emit = defineEmits<{ change: [value: string]; drag: [value: boolean] }>()
const ratio = computed(() => props.field.type === 'range'
  ? (+props.value - props.field.min) / (props.field.max - props.field.min) * 100 + '%' : '0%')
function numberChange(event: Event) {
  if (props.field.type !== 'range') return
  const input = event.target as HTMLInputElement
  if (input.value === '' || !Number.isFinite(input.valueAsNumber)) {
    input.value = props.value
    return
  }
  const val = String(Math.min(props.field.max, Math.max(props.field.min, input.valueAsNumber)))
  input.value = val
  emit('change', val)
}
</script>

<template>
  <div class="field" :class="'field-' + fieldKey">
    <template v-if="field.type === 'range'">
      <div v-if="fieldKey === 'cols'" class="property-line">
        <span>{{ field.label }}</span>
        <div class="segments" role="group" :aria-label="field.label">
          <button v-for="n in field.max-field.min+1" :key="n" type="button"
            :aria-pressed="+value === field.min+n-1" @click="emit('change',String(field.min+n-1))">{{ field.min+n-1 }}</button>
        </div>
      </div>
      <div v-else-if="field.max > 10000" class="property-line">
        <span>{{ field.label }}</span>
        <input class="input" type="number" :value="value" :aria-label="field.label" :min="field.min" :max="field.max" :step="field.step ?? 1" @change="numberChange">
      </div>
      <div v-else class="property-line range-line">
        <label>{{ field.label }}
          <input type="range" :aria-label="field.label" :value="value" :min="field.min" :max="field.max" :step="field.step ?? 1"
            :style="{ '--percentage': ratio }" @pointerdown="emit('drag',true)" @pointerup="emit('drag',false)"
            @pointercancel="emit('drag',false)" @blur="emit('drag',false)" @input="numberChange">
        </label>
        <div class="unit-input">
          <input type="number" :value="value" :aria-label="field.label+'数值'" :min="field.min" :max="field.max"
            :step="field.step ?? 1" @change="numberChange">
          <span v-if="field.unit">{{ field.unit }}</span>
        </div>
      </div>
    </template>
    <label v-else-if="field.type === 'select'" class="property-line">
      <span>{{ field.label }}</span>
      <span class="select-box">
        <select :value="value" :aria-label="field.label" @change="emit('change',($event.target as HTMLSelectElement).value)">
          <option v-for="(label, key) in field.choices" :key="key" :value="key">{{ label }}</option>
        </select><ChevronDown />
      </span>
    </label>
    <label v-else class="property-line">
      <span>{{ field.label }}</span>
      <input class="input" type="text" :aria-label="field.label" :value="value" :placeholder="field.placeholder"
        @input="emit('change',($event.target as HTMLInputElement).value)">
    </label>
  </div>
</template>
