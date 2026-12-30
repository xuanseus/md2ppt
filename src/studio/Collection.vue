<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { Search, X, Star, Download } from '@lucide/vue'
import SearchBox from '../ui/SearchBox.vue'
import { allExamples, categories, matches, placements, type PickMode, type Choice, type Placement } from './collection'
import { layoutCategories } from './layouts'
import { downloadMarkdown } from './download'
import type { Palette } from '../engine/theme'
import PreviewTile from './PreviewTile.vue'
import './collection.css'

defineProps<{ palette: Palette }>()
const emit = defineEmits<{
  choose: [item: Choice, action: PickMode, where: Placement]
}>()
const storageKey = 'md2ppt-saved-examples'
function getSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return new Set<string>(Array.isArray(raw) ? raw : [])
  } catch { return new Set<string>() }
}
const saved = ref(getSaved())
function toggle(name: string) {
  if (saved.value.has(name)) saved.value.delete(name)
  else saved.value.add(name)
  try { localStorage.setItem(storageKey, JSON.stringify([...saved.value])) } catch { /* ephemeral */ }
}
const modal = useTemplateRef('modal')
const query = ref('')
const active = ref(false)
const selection = ref('全部')
const mode = ref<PickMode>('browse')
const placement = ref<Placement>('current')
const input = useTemplateRef('input')
const grid = useTemplateRef('grid')
const choices = computed(() => allExamples.filter(i => {
  if (mode.value === 'layouts' && i.group !== '组合布局') return false
  if (mode.value === 'browse' && i.group === '组合布局') return false
  return matches(i, query.value)
}))
const groups = computed(() => mode.value === 'layouts' ? layoutCategories : [...categories, '组合布局'])
const tabs = computed(() => ['全部', '收藏', ...groups.value].map(group => {
  const items = choices.value.filter(item => group === '全部' || (group === '收藏' ? saved.value.has(item.name)
    : mode.value === 'layouts' && 'category' in item ? item.category === group : item.group === group))
  return { group, items }
}).filter(t => t.items.length || ['全部','收藏'].includes(t.group)))
const filtered = computed(() => (tabs.value.find(t => t.group === selection.value) ?? tabs.value[0]).items)
const title = computed(() => ({ browse:'组件总览', layouts:'布局总览', insert:'插入组件或布局' })[mode.value])
function scrollStart() { grid.value?.scrollTo(0,0) }
function clearSearch() {
  selection.value='全部'
  scrollStart()
  input.value?.clear()
}
function exportSelection() {
  const name = mode.value === 'layouts' ? 'layouts' : 'components'
  downloadMarkdown(name,filtered.value.map(item => item.example).join('\n\n---\n\n'))
}
async function show(action: PickMode, search = '', layoutsOnly = false) {
  active.value = true
  mode.value = action
  query.value = search
  selection.value = layoutsOnly ? '组合布局' : '全部'
  placement.value = layoutsOnly ? 'after' : 'current'
  await nextTick()
  modal.value?.showModal()
  scrollStart()
  input.value?.focus()
}
function choose(item: Choice) {
  modal.value?.close()
  emit('choose',item,mode.value,placement.value)
}
defineExpose({ show })
</script>

<template>
  <dialog ref="modal" aria-labelledby="collection-title" class="collection frosted" @close="active=!!modal?.open" @click.self="modal?.close()">
    <section v-if="active" class="collection-body">
      <header class="collection-head">
        <h2 id="collection-title">{{ title }}</h2>
        <SearchBox ref="input" v-model="query" placeholder="搜索名称、描述或语法" label="搜索总览"
          clear-label="清空总览搜索" @update:model-value="selection='全部';scrollStart()"
          @confirm="filtered.length === 1 && choose(filtered[0])" />
        <div v-if="mode==='insert'" class="placement" role="group" aria-label="插入位置">
          <button v-for="(label,id) in placements" :key="id" type="button" :aria-pressed="placement === id"
            @click="placement=id">{{ label }}</button>
        </div>
        <button v-else type="button" class="text-action export-collection" :title="'下载当前筛选的 '+filtered.length+' 个示例'"
          aria-label="下载筛选结果" :disabled="!filtered.length" @click="exportSelection">
          <Download /><span>下载示例集 ({{ filtered.length }})</span>
        </button>
        <button class="icon-btn" type="button" aria-label="关闭总览" @click="modal?.close()"><X /></button>
      </header>
      <div class="collection-content">
        <nav aria-label="筛选分类">
          <button v-for="tab in tabs" :key="tab.group" type="button" :aria-pressed="selection===tab.group"
            @click="selection = tab.group; scrollStart()">
            <Star v-if="tab.group==='收藏'" />{{ tab.group }}<span>{{ tab.items.length }}</span>
          </button>
        </nav>
        <div class="tile-grid" ref="grid">
          <PreviewTile v-for="example in filtered" :key="example.name" :example="example"
            :palette="palette" :saved="saved.has(example.name)" @save="toggle(example.name)" @choose="choose(example)" />
          <div v-if="!filtered.length" class="empty-note search-empty" role="status">
            <Star v-if="selection==='收藏'" /><Search v-else />
            {{ selection==='收藏' ? '点击卡片右下角的星标即可收藏。' : '没有匹配的内容。' }}
            <button type="button" @click="clearSearch">查看全部</button>
          </div>
        </div>
      </div>
    </section>
  </dialog>
</template>
