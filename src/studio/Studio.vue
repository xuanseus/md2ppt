<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import {
  ArrowLeft, ArrowRight, BookOpen, Clapperboard, ChevronDown, FileText, FolderOpen, GalleryHorizontal,
  Maximize2, PanelLeft, Play, RotateCcw, Settings2, Blocks, LayoutTemplate, FilePenLine, FileDown, LoaderCircle, X,
  Sun, Moon, SunMoon, Monitor, Contrast, LibraryBig,
} from '@lucide/vue'
import LiquidGlass from '../ui/LiquidGlass.vue'
import { useAppearance, opaque } from '../ui/appearance'
import { library } from '../blocks/catalog'
import { compile } from '../engine/compile'
import { plainLabel } from '../engine/markdown'
import { gridPlacement } from '../engine/layout'
import { type BlockNode, type Deck, type Slide, walkNodes } from '../engine/model'
import { navigate, type Command } from '../engine/playback'
import { controlClick } from '../player/usePlayer'
import { updateHeader, updatePageHeader } from '../engine/syntax'
import type { Palette } from '../engine/theme'
import SlideStage from '../stage/SlideStage.vue'
import CatalogNav from './CatalogNav.vue'
import Collection from './Collection.vue'
import { useDrafts } from './drafts'
import { type Choice, type PickMode, type Placement, type OpenMode, insertSnippet, locateSourceLine } from './collection'
import Guide from './Guide.vue'
import Inspector from './Inspector.vue'
import { findLayout, layouts } from './layouts'
import { sections, type Section } from './presets'
import SourceEditor from './SourceEditor.vue'
import { exportSlides } from './export'
import './editor.css'
import './studio.css'

const props = defineProps<{
  name: string; project: string; projectSource: string; projectPage: number
  palette: Palette; visible: boolean; reduced: boolean
}>()
const emit = defineEmits<{
  library: []
  select: [name: string]; open: [mode: OpenMode]; preview: [deck: Deck, page: number]; local: [name: string, md: string]
  projectPage: [index: number]
}>()
const section = ref<Section>('components')
const tabIndex = computed(() => Object.keys(sections).indexOf(section.value))
const { mode: appearance, skin } = useAppearance()
const looks = [
  { id:'system', icon:Monitor, title:'跟随系统' },
  { id:'light', icon:Sun, title:'浅色' },
  { id:'dark', icon:Moon, title:'深色' },
] as const
const appearanceButton = useTemplateRef('appearanceButton')
const appearancePanel = useTemplateRef('appearancePanel')
function alignAppearance() {
  const rect = appearanceButton.value?.getBoundingClientRect()
  if (!rect || !appearancePanel.value) return
  appearancePanel.value.style.setProperty('--anchor-x',(rect.left + rect.width/2)+'px')
  appearancePanel.value.style.setProperty('--anchor-y',(rect.bottom + 12)+'px')
}
const lastBlock = ref(library.definitions[0].name)
const lastLayout = ref(layouts[0].name)
const layout = computed(() => findLayout(props.name))
const composing = computed(() => props.name === 'project')
const item = computed(() => composing.value ? {
  name: 'project:' + props.project,
  example: props.projectSource.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'),
  title: '文稿副本',
  description: '选组件添加到本页，选布局在本页后新建。下载副本可保留修改，源文件不受影响。',
} : layout.value ?? library.get(props.name) ?? library.definitions[0])
const filename = computed(() => composing.value ? props.project.replace(/-ppt$/i,'')+'-副本' : item.value.name)
const position = ref({ page: 0, cue: 0 })
const line = ref(0)
const { source, write, travel, canUndo, canRedo, changed, available, diverged } =
  useDrafts(() => item.value, () => ({ ...position.value, line:line.value }))
const deck = computed(() => compile(source.value, library))
const slide = computed(() => deck.value.pages[position.value.page])
const blocks = computed(() => {
  const list: BlockNode[] = []
  if (slide.value) walkNodes(slide.value.nodes, block => { if (library.get(block.name)) list.push(block) })
  return list
})
const selected = computed(() => blocks.value.find(b => b.line === line.value) ?? blocks.value[0])
const activeMotion = computed(() => selected.value?.props.anim || (slide.value?.level ? slide.value.options.anim || 'none' : undefined))
const placement = computed(() => slide.value && selected.value
  ? gridPlacement(slide.value,selected.value,blocks.value) : undefined)
const dragging = ref(false)
const revision = ref(0)
const first = computed(() => position.value.page === 0 && position.value.cue === 0)
const last = computed(() => position.value.page === deck.value.pages.length - 1 && position.value.cue === slide.value?.cues)
const waiting = computed(() => !slide.value?.title && slide.value?.nodes.every(
  node => node.kind === 'component' && node.props.trigger === 'step' && node.start > position.value.cue,
))

const guide = useTemplateRef('guide')
const collection = useTemplateRef('collection')
const editor = useTemplateRef('editor')
const catalog = useTemplateRef('catalog')
const main = useTemplateRef('main')
const file = useTemplateRef('file')
const fileError = ref('')
const lastLocal = ref<{ name: string; text: string }>()
const exporting = ref(false)
const notice = ref('')
let noticeTimer: number | undefined
const targetName = computed(() => composing.value ? filename.value : props.project)
async function saveHTML(name = targetName.value, text = composing.value ? source.value : props.projectSource) {
  if (exporting.value) return
  playMenu.value?.hidePopover?.()
  exporting.value = true
  fileError.value = notice.value = ''
  clearTimeout(noticeTimer)
  try {
    const result = await exportSlides(name, text, props.palette.theme.value.name, props.palette.scene.value)
    notice.value = result.filename + ' · ' + result.pages + ' 页，双击文件即可放映'
    noticeTimer = window.setTimeout(() => { notice.value = '' }, 6500)
  } catch (err) {
    fileError.value = err instanceof Error ? err.message : '无法导出放映文件，请检查本地素材。'
    if (main.value) main.value.scrollTop = 0
  } finally { exporting.value = false }
}
const playMenu = useTemplateRef('playMenu')
const left = useTemplateRef<HTMLDialogElement>('leftPanel')
const right = useTemplateRef<HTMLDialogElement>('rightPanel')
const width = ref(window.innerWidth)
const narrow = computed(() => width.value <= 780)
const foldSettings = computed(() => width.value <= 1050)

watch(() => props.name, name => {
  section.value = findLayout(name) ? 'layouts' : 'components'
  if (section.value === 'layouts') lastLayout.value = name
  else if (!composing.value) lastBlock.value = name
}, { immediate: true })
watch(() => item.value.name, () => {
  line.value = 0
  position.value = navigate(deck.value.pages,position.value,{ page:composing.value ? props.projectPage : 0 })
  if (main.value) main.value.scrollTop = 0
  if (composing.value) void nextTick(revealPage)
}, { immediate:true })
watch(() => props.projectPage, page => {
  if (composing.value && page !== position.value.page) jump(page)
})
watch([composing, () => position.value.page, () => props.projectPage], () => {
  if (composing.value && position.value.page !== props.projectPage) emit('projectPage',position.value.page)
}, { immediate:true, flush:'post' })
watch(source, () => {
  position.value = navigate(deck.value.pages, position.value, { page: position.value.page })
  revision.value++
})

function move(cmd: Command) {
  const next = navigate(deck.value.pages, position.value, cmd)
  if (next.page !== position.value.page) line.value = 0
  position.value = next
}
function pageLabel(page: Slide) {
  if (page.title) return plainLabel(page.title)
  const first = page.nodes[0]
  return first?.kind === 'component' ? plainLabel(first.props.title || library.get(first.name)?.title || first.name)
    : first?.text.split('\n')[0].slice(0,48) || '无标题'
}
function revealPage() { if (slide.value) editor.value?.reveal(slide.value.line) }
function jump(page: number) {
  move({page})
  void nextTick(revealPage)
}
function navigatePreview(cmd: 'prev' | 'next') {
  const before = position.value.page
  move(cmd)
  if (position.value.page!==before) revealPage()
}
function locate(row: number) {
  const target = locateSourceLine(deck.value,row)
  if (target.page !== position.value.page) move({ page: target.page })
  line.value = target.line
}
function inspect(row: number) {
  line.value = row
  editor.value?.reveal(row)
}
async function history(direction:'undo'|'redo',caret?:number) {
  const bookmark = travel(direction,caret)
  if (!bookmark) return
  await nextTick()
  move({page:bookmark.page,cue:bookmark.cue})
  line.value = bookmark.line
  if (bookmark.caret !== undefined) editor.value?.place(bookmark.caret,false)
  else editor.value?.reveal(line.value || slide.value?.line || 1)
}
function inspectPreview(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof Element) || controlClick(event)) return
  const node = target.closest<HTMLElement>('[data-source-line]')
  if (node) inspect(Number(node.dataset.sourceLine))
}
function replay() {
  move({ cue: 0 })
  revision.value++
}
function reset() {
  write(item.value.example)
  line.value = 0
  move('first')
  replay()
  void nextTick(revealPage)
}
function editPage(key: string,value:string) {
  const page = slide.value
  if (!page?.level) return
  const next = deck.value.pages[position.value.page + 1]
  write(updatePageHeader(source.value,page.line,key,value,next),'page-'+key+'-'+page.line)
  void nextTick(revealPage)
}
function edit(key: string, value: string) {
  const block = selected.value
  if (!block) return
  write(updateHeader(source.value, block.line, { ...block.attrs, [key]: value }), key+'-'+block.line)
}
function autoPlace() {
  const block = selected.value
  if (!block) return
  const attrs = { ...block.attrs }
  delete attrs.span
  delete attrs.rows
  write(updateHeader(source.value,block.line,attrs))
}
function editMotion(name: string) {
  if (selected.value) edit('anim', name)
  else editPage('anim',name)
  replay()
  closeCatalog()
}
function chooseSection(name: Section) {
  section.value = name
  if (name === 'components' && layout.value) emit('select',lastBlock.value)
  if (name === 'layouts' && !layout.value && !composing.value) emit('select',lastLayout.value)
  if (narrow.value) left.value?.showModal()
}
function chooseBlock(name: string) {
  section.value = 'components'
  emit('select', name)
  closeCatalog()
}
function chooseLayout(name: string) {
  section.value = 'layouts'
  emit('select', name)
  closeCatalog()
}
function browse(query: string) {
  const action = composing.value ? 'insert' : section.value === 'layouts' ? 'layouts' : 'browse'
  closeCatalog()
  void collection.value?.show(action,query,composing.value && section.value==='layouts')
}
async function pick(example: Choice, action: PickMode, placement: Placement) {
  if (action === 'browse') {
    catalog.value?.clear()
    chooseBlock(example.name)
    return
  }
  if (action === 'layouts') { catalog.value?.clear(); chooseLayout(example.name); return }
  await insert(example.example,placement)
}
function chooseFromCatalog(name: string) {
  if (!composing.value) {
    if (findLayout(name)) chooseLayout(name)
    else chooseBlock(name)
    return
  }
  const recipe = findLayout(name)
  const choice = recipe ?? library.get(name)
  closeCatalog()
  if (choice) void insert(choice.example,recipe ? 'after' : 'current')
}
async function insert(snippet:string, placement:Placement) {
  const result = insertSnippet(source.value, snippet, placement,
    editor.value?.cursor() ?? source.value.length, deck.value, position.value.page)
  write(result.text)
  await nextTick()
  locate(result.line)
  await nextTick()
  if (placement === 'cursor') editor.value?.place(result.offset,true)
  else editor.value?.reveal(result.line)
  if (main.value) main.value.scrollTop = 0
}
function projectCopy() {
  playMenu.value?.hidePopover?.()
  emit('select','project')
}
function closeCatalog() { if (narrow.value) left.value?.close() }
function closeSettings() { if (foldSettings.value) right.value?.close() }
function open(mode: OpenMode) {
  playMenu.value?.hidePopover?.()
  emit('open', mode)
}
async function openFile() {
  const reader = file.value
  const value = reader?.files?.[0]
  if (!reader || !value) return
  reader.value = ''
  try {
    const text = await value.text()
    if (!text.trim()) { fileError.value = '文稿为空，请选择包含内容的 Markdown 文件。'; return }
    fileError.value = ''
    lastLocal.value = { name: value.name, text }
    emit('local', value.name, text)
  } catch { fileError.value = '文件读取失败，请重新选择 Markdown 文件。' }
}
async function shortcut(e: KeyboardEvent) {
  if (!props.visible || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing ||
    (e.target as Element)?.closest?.('input, textarea, select, [contenteditable], dialog')) return
  if (e.key === '/') {
    e.preventDefault()
    chooseSection(section.value === 'layouts' ? 'layouts' : 'components')
    await nextTick()
    catalog.value?.focus()
  }
}
function resize() {
  width.value = window.innerWidth
  void nextTick(alignAppearance)
}
function release() { dragging.value = false }
onMounted(() => {
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', shortcut)
  window.addEventListener('pointerup', release)
})
onBeforeUnmount(() => {
  clearTimeout(noticeTimer)
  window.removeEventListener('resize', resize)
  window.removeEventListener('keydown', shortcut)
  window.removeEventListener('pointerup', release)
})
</script>

<template>
  <div class="studio" :data-skin="skin" :data-opaque="opaque || undefined" :data-still="reduced || undefined">
    <header class="studio-bar">
      <a class="logo" href="#studio/bento" aria-label="MD2PPT 组件中心" @click.prevent="chooseBlock('bento'); section = 'components'">
        <svg fill="none" viewBox="0 0 40 34" aria-hidden="true">
          <path fill="#FFB197" d="M2 4.5a3 3 0 0 1 3-3h22.5a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" />
          <path fill="#fff" d="M5 9a4.5 4.5 0 0 1 4.5-4.5H32A4.5 4.5 0 0 1 36.5 9v18A4.5 4.5 0 0 1 32 31.5H9.5A4.5 4.5 0 0 1 5 27z" />
          <rect x="7" y="6.5" width="32" height="26" rx="4" fill="#F5632C" />
          <path fill="#fff" d="M19 14.6a1 1 0 0 1 1.5-.86l9 5a1 1 0 0 1 0 1.74l-9 5a1 1 0 0 1-1.5-.87z"/>
        </svg>
        MD2PPT
      </a>
      <LiquidGlass as="nav" class="resource-tabs" aria-label="设计资源" focusgroup="toolbar inline wrap"
        :bubble="false" :style="{ '--tab-index': tabIndex, '--tab-count': Object.keys(sections).length }">
        <span class="tab-selection" aria-hidden="true" />
        <button v-for="(tab,key) in sections" :key="key" type="button" :aria-pressed="section === key"
          :aria-haspopup="narrow ? 'dialog' : undefined"
          @click="chooseSection(key)"><component :is="tab.icon" aria-hidden="true" /><span>{{ tab.label }}</span></button>
      </LiquidGlass>
      <div class="bar-actions">
        <LiquidGlass class="file-actions" role="group" aria-label="文稿工具">
          <button type="button" ref="appearanceButton" title="界面外观" aria-label="界面外观" class="appearance-btn"
            popovertarget="appearance-panel" @click="alignAppearance">
            <SunMoon v-if="appearance==='system'" /><Sun v-else-if="appearance==='light'" /><Moon v-else />
          </button>
          <button class="guide-btn" type="button" title="使用指南" aria-label="使用指南" @click="guide?.show()">
            <BookOpen /><span>使用指南</span>
          </button>
          <i class="tool-divider" aria-hidden="true" />
          <button class="draft-btn" type="button" title="文稿库 · 管理多份 Markdown" aria-label="文稿库"
            @click="emit('library')">
            <LibraryBig /><span>文稿库</span>
          </button>
          <input ref="file" type="file" accept=".md,.markdown,text/markdown,text/plain" hidden @change="openFile">
          <button class="open-btn" type="button" title="打开本地 Markdown" aria-label="打开 MD" @click="file?.click()">
            <FolderOpen /><span>打开 MD</span>
          </button>
          <button class="export-btn" type="button" :title="'导出单文件放映版 · '+targetName" aria-label="导出 HTML"
            :disabled="exporting" :aria-busy="exporting" @click="saveHTML()">
            <LoaderCircle v-if="exporting" class="export-spinner" /><FileDown v-else />
            <span>{{ exporting ? '正在打包' : '导出 HTML' }}</span>
          </button>
        </LiquidGlass>
        <div popover ref="appearancePanel" id="appearance-panel" aria-label="界面外观" class="appearance-panel frosted">
          <h2>界面外观</h2>
          <div class="look-options" role="group" aria-label="编辑器外观">
            <button v-for="look in looks" :key="look.id" type="button" :aria-pressed="appearance===look.id"
              @click="appearance=look.id"><component :is="look.icon" />{{ look.title }}</button>
          </div>
          <button type="button" role="switch" :aria-checked="opaque" class="transparency-switch" @click="opaque=!opaque">
            <Contrast />减少透明度<span aria-hidden="true" />
          </button>
          <p>外观设置不会改变幻灯片配色。</p>
        </div>
        <div class="play-group">
          <button v-if="composing" type="button" title="从第一页放映当前副本" aria-label="放映副本" :disabled="!slide"
            @click="emit('preview',deck,0)"><Play fill="currentColor" />放映<span>副本</span></button>
          <button v-else type="button" :title="'放映 '+project" @click="open('deck')"><Play fill="currentColor" />放映<span>文稿</span></button>
          <button type="button" aria-label="放映选项" title="放映选项" popovertarget="play-menu"><ChevronDown /></button>
        </div>
        <div popover id="play-menu" class="play-menu frosted" ref="playMenu">
          <button v-if="narrow" type="button" @click="playMenu?.hidePopover?.();emit('library')"><LibraryBig /><b>文稿库</b></button>
          <button type="button" @click="open('deck')"><FileText /><span><b>{{ composing ? '放映项目原稿' : '项目文稿' }}</b><small>{{ project }}</small></span></button>
          <button type="button" aria-label="编辑项目副本" @click="projectCopy"><FilePenLine /><span><b>编辑文稿副本</b><small>插入组件和布局，保留源文件</small></span></button>
          <button v-if="!composing" type="button" :disabled="exporting" @click="saveHTML(filename,source)"><FileDown /><span><b>导出当前示例 HTML</b><small>{{ item.title }} · 含当前修改</small></span></button>
          <button v-if="lastLocal" type="button" :disabled="exporting" @click="saveHTML(lastLocal.name,lastLocal.text)"><FileDown /><span><b>导出上次打开的 MD</b><small>{{ lastLocal.name }}</small></span></button>
          <button type="button" @click="open('showcase')"><Clapperboard /><span><b>追光手记</b><small>12 页互动放映 · 图表、摄影与选片</small></span></button>
          <button type="button" @click="open('demo')"><GalleryHorizontal /><span><b>交互示例</b><small>9 页演示 · 15 个组件</small></span></button>
          <button type="button" @click="open('catalog')"><Blocks /><span><b>组件巡览</b><small>全部 {{ library.definitions.length }} 个组件 · 每页一个</small></span></button>
          <button type="button" @click="open('layouts')"><LayoutTemplate /><span><b>布局巡览</b><small>{{ layouts.length }} 套组合布局 · 逐页体验</small></span></button>
          <button v-if="narrow" class="mobile-guide" type="button" @click="playMenu?.hidePopover?.();guide?.show()"><BookOpen /><b>使用指南</b></button>
        </div>
      </div>
    </header>
    <div v-if="exporting || notice" class="export-notice" role="status">
      <span>{{ exporting ? '正在打包放映器和本地媒体…' : notice }}</span>
      <button v-if="!exporting" type="button" aria-label="关闭导出提示" @click="notice=''"><X /></button>
    </div>
    <div class="workspace">
      <component :is="narrow ? 'dialog' : 'div'" ref="leftPanel" class="left-panel frosted"
        :aria-label="narrow ? sections[section].label : undefined" @click.self="closeCatalog">
        <CatalogNav ref="catalog" :section="section" :selected="name" :layout="layout?.name ?? ''" :palette="palette"
          :compact="narrow" :composing="composing" :motion="activeMotion" @select="chooseFromCatalog" @motion="editMotion"
          @layout="chooseFromCatalog" @close="closeCatalog" @browse="browse" />
      </component>
      <main class="playground" ref="main">
        <div class="work-area">
          <div class="example-title">
            <div class="title-wrap">
              <div class="title-line">
                <button v-if="narrow" class="icon-btn" type="button" aria-label="展开目录" @click="left?.showModal()"><PanelLeft /></button>
                <h1>{{ item.title }}</h1>
                <button v-if="composing" type="button" class="text-action return-examples" @click="chooseBlock(lastBlock)">
                  <ArrowLeft /> 返回示例
                </button>
                <code v-else-if="!layout">:::{{ item.name }}</code>
              </div>
              <p>{{ item.description }}</p>
            </div>
            <LiquidGlass class="preview-actions" role="group" aria-label="预览工具">
              <button class="replay-btn" type="button" title="重播当前动画" aria-label="重播" :disabled="!slide" @click="replay">
                <RotateCcw /><span>重播</span>
              </button>
              <button class="expand-btn" type="button" title="从当前页放映预览" aria-label="放映预览" :disabled="!slide" @click="emit('preview',deck,position.page)">
                <Maximize2 /><span>预览</span>
              </button>
              <button v-if="foldSettings" class="settings-btn" type="button" title="参数设置" aria-label="参数设置" @click="right?.showModal()"><Settings2 /></button>
            </LiquidGlass>
          </div>
          <p v-if="fileError" role="alert" class="file-error">{{ fileError }} <button type="button" @click="fileError=''">关闭</button></p>
          <p v-if="composing && diverged" role="status" class="file-error">源文稿已更新。已保留当前草稿，点击「重置」可重新载入原稿。</p>
          <div class="preview-frame" @click="inspectPreview">
            <SlideStage v-if="slide" :key="item.name + '-' + position.page + '-' + revision" :slide="slide"
              :kit="palette.currentKit.value" :theme="palette.theme.value" :cue="position.cue"
              :pages="deck.pages.length" :index="position.page" :scene="palette.scene.value" :reduced="reduced || dragging || !visible"
              @seek="move({ cue: $event })" @jump="jump" />
            <div v-else class="empty-preview">在下方输入 Markdown 开始预览</div>
            <button v-if="slide && waiting" type="button" class="await-step" @click="move('next')"><Play /> 点击显示下一步</button>
          </div>
          <LiquidGlass v-if="slide && (slide.cues || deck.pages.length > 1)" class="cue-bar" role="group" aria-label="预览进度">
            <button type="button" class="icon-btn" aria-label="预览上一步" :disabled="first" @click="navigatePreview('prev')"><ArrowLeft /></button>
            <label v-if="deck.pages.length > 1" class="select-box page-select">
              <select :value="position.page" aria-label="预览页面" @change="jump(Number(($event.target as HTMLSelectElement).value))">
                <option v-for="(page,i) in deck.pages" :key="i" :value="i">第 {{ i+1 }} / {{ deck.pages.length }} 页 · {{ pageLabel(page) }}</option>
              </select><ChevronDown />
            </label>
            <span v-if="slide.cues" aria-live="polite">进度 {{ position.cue }} / {{ slide.cues }}</span>
            <button type="button" class="icon-btn" aria-label="预览下一步" :disabled="last" @click="navigatePreview('next')"><ArrowRight /></button>
          </LiquidGlass>
          <SourceEditor ref="editor" :source="source" :issues="deck.issues" :filename="filename"
            :can-undo="canUndo" :can-redo="canRedo" :changed="changed" :available="available"
            :selected-line="line" @locate="locate" @edit="(value,caret)=>write(value,'typing',caret)"
            @history="history" @insert="collection?.show('insert')" />
        </div>
      </main>
      <component :is="foldSettings ? 'dialog' : 'div'" ref="rightPanel" class="right-panel frosted"
        :aria-label="foldSettings ? '参数设置' : undefined" @click.self="closeSettings">
        <Inspector :blocks="blocks" :selected="selected" :placement="placement" :palette="palette" :compact="foldSettings"
          :page="slide" :composing="composing" @page="editPage" @select="inspect" @auto-place="autoPlace"
          @edit="edit" @drag="dragging = $event" @reset="reset" @close="closeSettings" />
      </component>
    </div>
    <Guide ref="guide" />
    <Collection ref="collection" :palette="palette" @choose="pick" />
  </div>
</template>
