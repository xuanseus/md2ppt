<script setup lang="ts">
import { computed } from 'vue'
import { ChevronDown, PanelsTopLeft } from '@lucide/vue'
import type { Slide } from '../engine/model'
import { columns, pageColumns } from '../engine/layout'
import { motionNames, range, select, text } from '../engine/registry'
import { scenes } from '../engine/theme'
import { transitions } from '../player/usePlayer'
import FieldControl from './FieldControl.vue'

const props = defineProps<{ page:Slide; expanded:boolean }>()
const emit = defineEmits<{ change:[key:string,value:string]; drag:[value:boolean] }>()
const layoutNames = {
  auto:'自动布局', cover:'封面', 'cover-split':'分屏封面','cover-minimal':'极简封面',
  section:'章节','section-icon':'图标章节','section-number':'编号章节',
  stack:'纵向排列',content:'正文','content-centered':'居中正文','content-cards':'内容卡片',
  'two-column':'左右双栏','two-top-bottom':'上下分组','two-asymmetric':'主次双栏',
  comparison:'对比','comparison-cards':'卡片对比',grid:'网格',bento:'Bento 网格',split:'分栏',
  stats:'关键数据','stats-grid':'指标网格','stats-inline':'内联数字',
  quote:'引用','quote-large':'大字引用','code-full':'代码',
  timeline:'时间线','timeline-horizontal':'横向时间线',
  list:'列表','list-numbered':'编号列表','list-checklist':'清单',
  'media-hero':'大图或视频','media-grid':'图片网格',
}
const caption = text('总览名称', '', '默认跟随页面标题')
const layout = select('页面布局','auto',layoutNames)
const scene = select('页面背景','',{ '':'跟随主题', ...scenes })
const animation = select('页面入场','',{ '':'默认', ...motionNames })
const design = select('页面风格','',{ '':'默认', workshop:'课堂演示' })
const transition = select('页面转场','',{ '':'默认', glide:transitions.glide, dissolve:transitions.dissolve, depth:transitions.depth, cut:transitions.cut })
const cols = range('网格列数',2,1,6)
const opts = computed(()=>props.page.options)
function rename(event: Event) {
  const input = event.target as HTMLInputElement
  const value = input.value.trim()
  input.value = value || props.page.title
  if (value && value !== props.page.title) emit('change','title',value)
}
</script>
<template>
  <details class="settings-section" :open="expanded">
    <summary><PanelsTopLeft /> 页面设置 <ChevronDown class="fold" /></summary>
    <div class="field-list">
      <label class="property-line">
        <span>页面标题</span>
        <input type="text" class="input" :value="page.title" aria-label="页面标题" @change="rename">
      </label>
      <FieldControl field-key="caption" :field="caption" :value="opts.caption || ''" @change="emit('change','caption',$event)" />
      <FieldControl field-key="layout" :field="layout" :value="opts.layout || 'auto'" @change="emit('change','layout',$event)" />
      <FieldControl field-key="design" :field="design" :value="opts.design || ''" @change="emit('change','design',$event)" />
      <FieldControl v-if="columns.has(opts.layout) && opts.layout !== 'two-asymmetric'" field-key="cols" :field="cols"
        :value="String(pageColumns(opts))" @change="emit('change','cols',$event)" @drag="emit('drag',$event)" />
      <FieldControl field-key="scene" :field="scene" :value="opts.scene || ''" @change="emit('change','scene',$event)" />
      <FieldControl field-key="transition" :field="transition" :value="opts.transition || ''" @change="emit('change','transition',$event)" />
      <FieldControl field-key="anim" :field="animation" :value="opts.anim || ''" @change="emit('change','anim',$event)" />
    </div>
  </details>
</template>
