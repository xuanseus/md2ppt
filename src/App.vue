<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { compile } from './engine/compile'
import { library } from './blocks/catalog'
import { usePalette } from './engine/theme'
import { useDocument } from './engine/document'
import { useReducedMotion } from './engine/motion'
import type { Deck } from './engine/model'
import demoMd from '../md/components-ppt.md?raw'
import showcaseMd from '../md/追光手记-ppt.md?raw'
import Studio from './studio/Studio.vue'
import DocumentLibrary from './library/Library.vue'
import { findLayout } from './studio/layouts'
import { tourDeck, tours, type OpenMode } from './studio/collection'
import Presenter from './player/Presenter.vue'
import { provideAppearance } from './ui/appearance'

provideAppearance()
const palette = usePalette()
const reduced = useReducedMotion()
const project = useDocument()
const activeSource = computed(() => compile(project.source.value, library))
const demo = computed(() => compile(demoMd, library))
const showcase = computed(() => compile(showcaseMd, library))
const catalog = computed(() => tourDeck('catalog'))
const layouts = computed(() => tourDeck('layouts'))
const preview = shallowRef<Deck>()
const local = shallowRef<{ name: string; content: Deck }>()

type Mode = 'studio' | OpenMode | 'preview' | 'local' | 'library' | 'reading'
const defaultMode = import.meta.env.DEV || location.pathname.endsWith('/studio.html') ? 'studio' : 'deck'
const mode = ref<Mode>(defaultMode)
const studioLoaded = ref(false)
const libraryLoaded = ref(false)
const currentFile = ref('')
const documents = ref<InstanceType<typeof DocumentLibrary>>()
const blockName = ref(library.definitions[0].name)
const projectPage = ref(0)
const initialPage = ref(0)
const playCount = ref(0)

function openPage(next: Mode, page = 0) {
  mode.value = next
  initialPage.value = page
  if (next === 'studio') studioLoaded.value = true
  else if (next === 'library') libraryLoaded.value = true
  else playCount.value++
  syncAddress(page)
}
function syncAddress(page: number) {
  const studioRoute = findLayout(blockName.value) ? 'layout/' : 'studio/'
  const editorRoute = blockName.value === 'project' ? 'project/' + (projectPage.value+1) : studioRoute + blockName.value
  const libraryRoute = 'library'+(currentFile.value?'/'+encodeURIComponent(currentFile.value):'')
  const hash = mode.value === 'studio' ? editorRoute : mode.value==='library'?libraryRoute:
    mode.value==='reading'?libraryRoute+'/play/'+(page+1):mode.value + '/' + (page + 1)
  if (location.hash !== '#' + hash) history.replaceState(null, '', '#' + hash)
}
function readAddress() {
  const [route, param, action, page] = location.hash.replace(/^#\/?/, '').split('/')
  if (route==='library') {
    try { currentFile.value=decodeURIComponent(param || '') } catch { currentFile.value='' }
    openPage('library')
    if (action==='play') void nextTick(()=>documents.value?.playAfterLoad(Math.max(0,Number.parseInt(page)-1||0)))
    return
  }
  if (route === 'studio' && library.get(param)) blockName.value = param
  if (route === 'layout' && findLayout(param)) blockName.value = param
  if (route === 'project') {
    blockName.value = 'project'
    projectPage.value = Math.max(0, Number.parseInt(param) - 1 || 0)
  }
  if (route === 'deck' || route === 'demo' || route === 'showcase' || route === 'catalog' || route === 'layouts' ||
    route === 'local' && local.value || route === 'preview' && preview.value) {
    openPage(route, Math.max(0, Number.parseInt(param) - 1 || 0))
  } else openPage(route ? 'studio' : defaultMode)
}
function showPreview(deck: Deck, page: number) {
  preview.value = deck
  openPage('preview',page)
}
function selectDocument(path:string) {
  currentFile.value=path
  if(mode.value==='library') syncAddress(0)
}
function playDocument(deck:Deck,page:number) {
  preview.value=deck
  openPage('reading',page)
}
function showLocal(name: string, md: string) {
  local.value = { name, content: compile(md, library) }
  openPage('local')
}
function selectBlock(name: string) { blockName.value = name; syncAddress(0) }
function editPage(index: number) {
  projectPage.value = index
  if (mode.value === 'studio' && blockName.value === 'project') syncAddress(index)
}
function returnToStudio(index: number) {
  if(mode.value==='reading') {
    openPage('library')
    documents.value?.returnToPage(index)
    return
  }
  if (mode.value === 'catalog' || mode.value === 'layouts') {
    blockName.value = tours[mode.value][index]?.name ?? blockName.value
  }
  if (mode.value === 'preview' && blockName.value === 'project') projectPage.value = index
  openPage('studio')
}
const activeDeck = computed(() => {
  if (mode.value === 'demo') return demo.value
  if (mode.value === 'showcase') return showcase.value
  if (mode.value === 'catalog') return catalog.value
  if (mode.value === 'layouts') return layouts.value
  if (mode.value === 'local' && local.value) return local.value.content
  if ((mode.value === 'preview'||mode.value==='reading') && preview.value) return preview.value
  return activeSource.value
})
const title = computed(() => ({
  library: '文稿库', reading: currentFile.value.split('/').at(-1)?.replace(/(-ppt)?\.md$/i,'') || '文稿放映',
  studio: blockName.value === 'project' ? '文稿副本' : '组件中心',
  preview: blockName.value === 'project' ? '副本预览' : '组件预览', demo: '交互示例', deck: project.name, local: local.value?.name ?? '本地文稿',
  catalog: '组件巡览', layouts: '布局巡览', showcase: '追光手记',
})[mode.value])
readAddress()
watch(title, val => { document.title = val + ' · MD2PPT' }, { immediate: true })
onMounted(() => window.addEventListener('hashchange', readAddress))
onBeforeUnmount(() => window.removeEventListener('hashchange', readAddress))
</script>

<template>
  <Studio v-if="studioLoaded" v-show="mode === 'studio'" :visible="mode === 'studio'"
    :palette="palette" :reduced="reduced" :name="blockName" :project="project.name"
    :project-source="project.source.value" :project-page="projectPage"
    @select="selectBlock" @open="openPage" @preview="showPreview" @local="showLocal" @project-page="editPage"
    @library="openPage('library')" />
  <DocumentLibrary ref="documents" v-if="libraryLoaded" v-show="mode==='library'" :visible="mode==='library'"
    :project="project.name" :source="project.source.value" :palette="palette" :reduced="reduced"
    :path="currentFile" @select="selectDocument" @studio="openPage('studio')" @play="playDocument" />
  <Presenter v-if="mode !== 'studio' && mode!=='library'" :key="playCount" :deck="activeDeck" :title="title"
    :start="initialPage" :palette="palette" :reduced="reduced" :can-close="studioLoaded || mode !== 'deck'"
    @close="returnToStudio" @page="syncAddress" />
</template>
