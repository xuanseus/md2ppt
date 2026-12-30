<script setup lang="ts">
import { ChevronDown, RotateCcw, Settings2, Sparkles, Palette as ColorIcon, Box, X } from '@lucide/vue'
import { computed } from 'vue'
import { library } from '../blocks/catalog'
import { motionFields, placementFields } from '../engine/registry'
import type { Palette } from '../engine/theme'
import type { BlockNode, Slide } from '../engine/model'
import type { gridPlacement } from '../engine/layout'
import FieldControl from './FieldControl.vue'
import PageFields from './PageFields.vue'
import ThemePicker from './ThemePicker.vue'

const props = defineProps<{
  blocks: BlockNode[]; selected?: BlockNode; palette: Palette; compact?: boolean; placement?: ReturnType<typeof gridPlacement>
  page?: Slide; composing: boolean
}>()
const emit = defineEmits<{
  select: [line: number]; edit: [key: string, value: string]; reset: []; autoPlace: []; drag: [value: boolean]; close: []
  page: [key: string, value: string]
}>()
const spec = computed(() => props.selected ? library.get(props.selected.name) : undefined)
const animationFields = computed(() => Object.fromEntries(Object.entries(motionFields)
  .filter(([key]) => key !== 'stagger' || props.selected?.props.anim.startsWith('stagger-'))))
const fields = computed(() => {
  const fields = { ...spec.value?.fields }
  const { span, rows } = placementFields
  if (props.placement) {
    if (span.type==='range' && props.placement.cols > 1) fields.span = { ...span, max: props.placement.cols }
    fields.rows = rows
  }
  return fields
})
const fieldValue = (block:BlockNode, key:string) =>
  props.placement && (key==='span' || key==='rows') ? props.placement[key] : block.props[key]
</script>

<template>
  <aside class="inspector" aria-label="属性面板">
    <div class="inspector-title">
      <h2><Settings2 /> 参数设置</h2>
      <button type="button" class="text-action" @click="emit('reset')" :title="composing ? '重新载入项目原稿（可撤销）' : '还原当前示例'"><RotateCcw /> 重置</button>
      <button v-if="compact" class="icon-btn" aria-label="关闭参数面板" @click="emit('close')"><X /></button>
    </div>
    <div class="inspector-body">
      <details open class="settings-section">
        <summary><ColorIcon /> 主题样式 <ChevronDown class="fold" /></summary>
        <ThemePicker :palette="palette" />
      </details>
      <PageFields v-if="page?.level" :page="page" :expanded="!selected"
        @change="(key,value)=>emit('page',key,value)" @drag="emit('drag',$event)" />
      <template v-if="selected && spec">
        <details open class="settings-section">
          <summary><Box /> 组件属性 <ChevronDown class="fold" /></summary>
          <div class="field-list">
            <label v-if="blocks.length > 1" class="select-box block-select">
              <select :value="selected.line" aria-label="编辑组件" @change="emit('select',Number(($event.target as HTMLSelectElement).value))">
                <option v-for="(b,i) in blocks" :key="b.line" :value="b.line">
                  {{ i === 0 ? '' : '↳ ' }}{{ library.get(b.name)?.title || b.name }}{{ b.props.title ? ' · '+b.props.title : '' }}
                </option>
              </select><ChevronDown />
            </label>
            <FieldControl v-for="(field,key) in fields" :key="key" :field="field" :field-key="key" :value="fieldValue(selected,key)"
              @change="emit('edit', key,$event)" @drag="emit('drag', $event)" />
            <button v-if="placement && (selected.attrs.span || selected.attrs.rows)" type="button"
              class="text-action" @click="emit('autoPlace')"><RotateCcw /> 恢复自动排布</button>
          </div>
        </details>
        <details open class="settings-section">
          <summary><Sparkles /> 交互动画 <ChevronDown class="fold" /></summary>
          <div class="field-list">
            <FieldControl v-for="(field,key) in animationFields" :key="key" :field="field" :field-key="key" :value="selected.props[key]"
              @change="emit('edit',key,$event)" @drag="emit('drag',$event)" />
          </div>
        </details>
      </template>
      <p v-else class="empty-note">在 Markdown 中插入组件，即可调节属性。</p>
    </div>
  </aside>
</template>
