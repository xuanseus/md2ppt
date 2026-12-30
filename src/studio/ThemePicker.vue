<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { kits, scenes, type Palette } from '../engine/theme'
const { palette } = defineProps<{ palette: Palette }>()
function changeKit(e: Event) {
  const kit = kits.find(k => k.id === (e.target as HTMLSelectElement).value)
  if (kit) palette.setTheme(kit.themes[0])
}
</script>

<template>
  <div class="theme-picker">
    <label class="select-box">
      <select :value="palette.currentKit.value.id" aria-label="主题套件" @change="changeKit">
        <option v-for="kit in kits" :key="kit.id" :value="kit.id">{{ kit.label }}</option>
      </select>
      <ChevronDown />
    </label>
    <div class="swatches" role="group" aria-label="配色">
      <button v-for="t in palette.currentKit.value.themes" :key="t.name" type="button" :title="t.label"
        :aria-label="t.label" :aria-pressed="palette.theme.value.name === t.name"
        :style="{ '--swatch': t.vars['--color-accent'], '--base': t.vars['--color-background'] }"
        @click="palette.setTheme(t)">
        <Check v-if="palette.theme.value.name === t.name" aria-hidden="true" />
      </button>
    </div>
    <label class="property-line"><span>场景背景</span>
      <span class="select-box">
        <select :value="palette.scene.value" aria-label="场景背景"
          @change="palette.setScene(($event.target as HTMLSelectElement).value)">
          <option v-for="(label,id) in scenes" :key="id" :value="id">{{ label }}</option>
        </select>
        <ChevronDown />
      </span>
    </label>
  </div>
</template>
