<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Check, ChevronDown, SearchX, X, LayoutGrid, Plus } from '@lucide/vue'
import SearchBox from '../ui/SearchBox.vue'
import { allExamples, categories, matches } from './collection'
import { layoutCategories } from './layouts'
import { library } from '../blocks/catalog'
import { motionNames } from '../engine/registry'
import { useReducedMotion, vEntry } from '../engine/motion'
import { kits, type Palette } from '../engine/theme'
import { icons, layouts, sections, type Section } from './presets'

const props = defineProps<{
  section: Section; selected: string; layout: string; motion?: string;
  palette: Palette; compact?: boolean; composing: boolean
}>()
const emit = defineEmits<{
  select: [name: string]; motion: [name: string]; layout: [name: string]; close: []
  browse: [query: string]
}>()
const query = ref('')
const reduced = useReducedMotion()
const sample = ref('')
const motionGroups = [
  { title: '位移与淡入', keys: ['fade-up', 'fade', 'slide-left', 'slide-right', 'slide-down', 'glide'] },
  { title: '缩放与旋转', keys: ['scale', 'zoom-out', 'pop', 'tilt', 'flip', 'turn'] },
  { title: '聚焦与遮罩', keys: ['lens', 'blur', 'wipe', 'curtain', 'iris', 'aperture', 'sweep-up'] },
  { title: '逐项入场', keys: ['stagger-up', 'stagger-scale', 'stagger-left', 'stagger-right', 'stagger-pop',
    'stagger-focus', 'stagger-center', 'stagger-wipe', 'stagger-cascade'] },
  { title: '静态', keys: ['none'] },
] as const
const input = useTemplateRef('search')
const nav = useTemplateRef('nav')
function locateCurrent() {
  const el = nav.value?.querySelector<HTMLElement>('[aria-current=true]')
  const group = el?.closest('details')
  if (group) group.open = true
  el?.scrollIntoView?.({ block: 'nearest' })
}
onMounted(locateCurrent)
watch(() => [props.selected, props.section, props.layout], locateCurrent, { flush: 'post' })
const results = computed(() => categories.map(group => ({
  group, members: library.definitions.filter(def => def.group === group && matches(def,query.value)),
})).filter(g => g.members.length))
const layoutResults = computed(() => layoutCategories.map(group => ({
  group, members: allExamples.filter(item => 'category' in item && item.category === group && matches(item,query.value)),
})).filter(g => g.members.length))
function chooseFirst() {
  const first = (props.section === 'layouts' ? layoutResults : results).value[0]?.members[0]
  if (!first) return
  if (props.section === 'layouts') emit('layout',first.name)
  else emit('select',first.name)
}
watch(() => props.section, () => { query.value = '' })
defineExpose({ focus: () => input.value?.focus(), clear: () => { query.value = '' } })
</script>

<template>
  <aside ref="nav" class="catalog" :aria-label="sections[section].label">
    <div v-if="compact" class="compact-title">
      <strong>{{ sections[section].label }}</strong>
      <button type="button" class="icon-btn" aria-label="关闭目录" @click="emit('close')"><X /></button>
    </div>
    <template v-if="section === 'components' || section === 'layouts'">
      <SearchBox ref="search" v-model="query" :label="section==='layouts'?'搜索布局':'搜索组件'"
        shortcut="/" @confirm="chooseFirst" />
    </template>
    <template v-if="section === 'components'">
      <button type="button" class="catalog-browse" @click="emit('browse',query)">
        <LayoutGrid />{{ composing ? '选择组件' : '组件总览' }}<span>{{ library.definitions.length }}</span>
      </button>
      <div class="catalog-list">
        <details v-for="{group, members} in results" :key="group + !!query" open>
          <summary>{{ group }} <small>{{ members.length }}</small><ChevronDown /></summary>
          <button v-for="item in members" :key="item.name" :aria-current="item.name === selected ? 'true' : undefined"
            type="button" class="nav-item" :title="composing ? '添加到本页' : undefined" @click="emit('select', item.name)">
            <component :is="icons[item.name] || icons.card" aria-hidden="true" />{{ item.title }}
            <Plus v-if="composing" class="quick-insert" aria-hidden="true" />
          </button>
        </details>
        <div v-if="!results.length" class="empty-note search-empty" role="status">
          <SearchX />没有匹配的组件
          <button type="button" @click="input?.clear()">查看全部组件</button>
        </div>
      </div>
    </template>
    <div v-else-if="section === 'animations'" class="catalog-list">
      <details v-for="group in motionGroups" :key="group.title" open>
        <summary>{{ group.title }}<small>{{ group.keys.length }}</small><ChevronDown /></summary>
        <button v-for="key in group.keys" :key="key" class="nav-item animation-option" type="button"
          :disabled="!motion" :aria-current="motion === key ? 'true' : undefined" @click="emit('motion', key)"
          @pointerenter="sample=key" @focus="sample=key" @blur="sample=''" @pointerleave="sample=''">
          <span v-entry="{name:key, duration:540, delay:0, active:sample===key, reduced, miniature:true}"
            class="motion-sample" :data-name="key" aria-hidden="true">
            <span data-stagger><i /><i /><i /></span>
          </span>
          {{ motionNames[key] }}
        </button>
      </details>
      <p class="empty-note">{{ motion ? '选择效果，在预览中重播。' : '请先选择一个组件。' }}</p>
    </div>
    <div v-else-if="section === 'themes'" class="catalog-list">
      <details v-for="kit in kits" :key="kit.id" :open="palette.currentKit.value.id === kit.id">
        <summary>{{ kit.label }} <ChevronDown /></summary>
        <button v-for="t in kit.themes" :key="t.name" class="nav-item" type="button" :aria-current="palette.theme.value.name === t.name ? 'true' : undefined"
          @click="palette.setTheme(t);emit('close')">
          <span class="theme-chip" :style="{ background: t.vars['--color-background'], color:t.vars['--color-accent'] }" />
          {{ t.label }} <Check v-if="palette.theme.value.name === t.name" class="theme-check" />
        </button>
      </details>
    </div>
    <template v-else>
      <button type="button" class="catalog-browse" @click="emit('browse',query)">
        <LayoutGrid />{{ composing ? '选择布局' : '布局总览' }}<span>{{ layouts.length }}</span>
      </button>
      <div class="catalog-list">
        <details v-for="{group, members} in layoutResults" :key="group + !!query" open>
          <summary>{{ group }} <small>{{ members.length }}</small><ChevronDown /></summary>
          <button v-for="item in members" :key="item.name" type="button" class="nav-item layout-choice"
            :aria-current="layout === item.name ? 'true' : undefined" @click="emit('layout',item.name)">
            <span class="layout-shape" :data-layout="'shape' in item ? item.shape : 0"><i /><i /><i /><i /></span>
            {{ item.title }}
            <Plus v-if="composing" class="quick-insert" aria-hidden="true" />
          </button>
        </details>
        <div v-if="!layoutResults.length" class="empty-note search-empty" role="status">
          <SearchX />没有匹配的布局
          <button type="button" @click="input?.clear()">查看全部布局</button>
        </div>
      </div>
    </template>
  </aside>
</template>
