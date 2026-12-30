<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import {
  ArrowLeft, ArrowRight, Bold, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Code, Columns2, Download, Ellipsis, FileDown, FilePenLine, FilePlus2, FileText, FileUp, FolderInput,
  Heading1, Heading2, History, Italic, Keyboard, LayoutGrid, Link2, List, ListOrdered, Maximize2,
  MonitorPlay, PanelLeft, PanelRight, Play, Plus, Presentation, Quote, Redo2, RefreshCw, RotateCcw,
  Save, Search, SquareCode, Star, Trash2, Underline, Undo2, WandSparkles, X,
} from '@lucide/vue'
import { useAppearance, opaque } from '../ui/appearance'
import LiquidGlass from '../ui/LiquidGlass.vue'
import { useCopy } from '../engine/clipboard'
import { downloadBlob } from '../engine/download'
import { library } from '../blocks/catalog'
import { compile } from '../engine/compile'
import { plainLabel } from '../engine/markdown'
import type { Deck, Slide } from '../engine/model'
import { navigate, keyboardCommand, type Command as Navigation } from '../engine/playback'
import type { Palette } from '../engine/theme'
import { controlClick } from '../player/usePlayer'
import SlideStage from '../stage/SlideStage.vue'
import Collection from '../studio/Collection.vue'
import { insertSnippet, locateSourceLine, type Choice, type PickMode, type Placement } from '../studio/collection'
import { exportSlides } from '../studio/export'
import { autoMotion } from '../authoring/design'
import { fileName, folderOf, isDeck, stem } from './model'
import { forSlides, headings, linksOf, readingHtml, resolveNote, slideSyntax } from './links'
import { useShelf, type View } from './useShelf'
import { useWriter } from './useWriter'
import { connected } from './storage'
import { shortName, type FilesView, type Popup } from './nav'
import { command, isFormat, hint, tooltip, type Command } from './keys'
import Files from './Files.vue'
import Dialogs from './Dialogs.vue'
import './library.css'

const props=defineProps<{project:string;source:string;path:string;palette:Palette;reduced:boolean;visible:boolean}>()
const emit=defineEmits<{select:[path:string];play:[deck:Deck,page:number];studio:[]}>()
const store=useShelf(props,path=>emit('select',path))
const {skin,mode:look}=useAppearance()
const {note,notes,source,active,tabs,drafts,view,partner,textOf,ready,diverged,edited,cached,working,
  notice,error,toast,favorites,open,close,refresh,star,save,reopen,importFiles}=store
const {copy,status}=useCopy()
const collection=useTemplateRef('collection')
const modal=useTemplateRef('modal')
const file=useTemplateRef('file')
const editor=useTemplateRef('editor')
const search=useTemplateRef('search')
const reader=useTemplateRef('reader')
const outlineList=useTemplateRef('outlineList')
const tabList=useTemplateRef('tabList')
const menu=useTemplateRef('menu')
const width=ref(window.innerWidth)
const narrow=computed(()=>width.value<=780)
const compact=computed(()=>width.value<=1100)
const left=ref(!narrow.value),right=ref(!compact.value)
const mode=ref<FilesView>('tree'),folder=ref(''),focus=ref(false),font=ref(16)
const secondary=ref<'outline'|'links'>('outline')
const playing=ref(false)
const busy=ref(false)
const asDeck=computed(()=>isDeck(active.value)||slideSyntax(source.value))
const preview=computed(()=>forSlides(source.value))
const deck=computed(()=>compile(preview.value,library))
const slides=computed(()=>deck.value.pages)
const position=ref({page:0,cue:0})
const revision=ref(0)
watch(source,()=>revision.value++)
const savedPages=new Map<string,number>()
const slide=computed(()=>slides.value[position.value.page])
const rendered=computed(()=>readingHtml(source.value,active.value,notes.value))
const words=computed(()=>source.value.replace(/\s/g,'').length)
const pageName=(page:Slide)=>{
  const first=page.nodes[0]
  return plainLabel(page.caption || page.title || (first?.kind==='component' ?
    first.props.title || library.get(first.name)?.title:first?.text.split('\n')[0].slice(0,45)) || '未命名页面')
}
const structure=computed(()=>asDeck.value?slides.value.map(p=>({title:pageName(p),line:p.line,depth:1})):headings(source.value))
const backlinks=computed(()=>notes.value.filter(n=>n.path!==active.value && linksOf(textOf(n)).some(target=>
  resolveNote(target,n.path,notes.value)?.path===active.value)))
const outgoing=computed(()=>linksOf(source.value).map(target=>({target,note:resolveNote(target,active.value,notes.value)})))
const activeHeading=ref(0)
const marked=computed(()=>asDeck.value?position.value.page:activeHeading.value)
const writer=useWriter(store,editor,line=>{
  if(asDeck.value){
    const page=locateSourceLine(deck.value,line).page
    if(position.value.page!==page) position.value={page,cue:0}
  } else {
    activeHeading.value=Math.max(0,structure.value.filter(item=>item.line<=line).length-1)
  }
})
const {history,typewriter,caret,reveal,gotoLine,begin,beforeInput,input,action,undo,finding,replacing,
  needle,replacement,index,matches,find,replace}=writer
const formats={bold:Bold,italic:Italic,underline:Underline,h1:Heading1,h2:Heading2,link:Link2,code:Code,quote:Quote,ul:List,ol:ListOrdered}
const views={source:{label:'源码',icon:SquareCode},split:{label:'分栏',icon:Columns2},read:{label:'预览',icon:BookOpen}}
function hideMenu(){menu.value?.hidePopover?.()}
function dismiss() {
  hideMenu()
  if (narrow.value) left.value=false
  if (compact.value) right.value=false
}
function choose(path:string){
  dismiss()
  open(path)
}
function popup(id:Popup) {
  hideMenu()
  void modal.value?.show(id)
}
function toggleLeft() {
  if (narrow.value) right.value=false
  left.value=!left.value
}
function toggleRight() {
  if(narrow.value) left.value=false
  right.value=!right.value
}
function resize() {
  const old=width.value
  width.value=window.innerWidth
  if((old<=780)!==narrow.value) left.value=!narrow.value
  if((old<=1100)!==compact.value) right.value=!compact.value
  if (editor.value) void nextTick(reveal)
}
function advance(direction:Navigation,sync=true){
  const next=navigate(slides.value,position.value,direction)
  const changed=next.page!==position.value.page
  position.value=next
  if(sync && changed && view.value!=='read') gotoLine(slides.value[next.page]?.line||1,false)
}
function clickStage(e:MouseEvent){
  if(!controlClick(e) && window.getSelection()?.isCollapsed) advance('next')
}
function jump(idx:number) {
  if(asDeck.value) advance({page:idx},false)
  else {
    activeHeading.value=idx
    const h=reader.value?.querySelectorAll('h1,h2,h3,h4,h5,h6')[idx]
    h?.scrollIntoView({block:'start',behavior:props.reduced?'instant':'smooth'})
  }
  if(view.value!=='read') gotoLine(structure.value[idx]?.line||1)
  dismiss()
}
function readLink(e:MouseEvent){
  const path=(e.target as Element).closest<HTMLElement>('[data-note]')?.dataset.note
  if(path) choose(path)
}
async function switchView(id:View) {
  const previous=view.value
  view.value=id
  if(id==='read') finding.value=false
  else {
    await nextTick()
    const cursor=history.value
    const at=asDeck.value?locateSourceLine(deck.value,source.value.slice(0,cursor.start).split('\n').length).page:0
    if(asDeck.value && previous==='read' && at!==position.value.page) gotoLine(slide.value?.line??1)
    else writer.select(cursor.start,cursor.end,true,true)
  }
}
function play(from=position.value.page) {
  if(!slides.value.length) return
  dismiss()
  playing.value=true
  emit('play',deck.value,asDeck.value?from:0)
}
function returnToPage(i:number) {
  playing.value=false
  void nextTick(()=>{if(asDeck.value) advance({page:i})})
}
const pending=ref<number>()
function playAfterLoad(page:number) {
  if(ready.value && active.value===props.path) play(page)
  else pending.value=page
}
defineExpose({returnToPage,playAfterLoad})
watch([ready,active],async()=>{
  if(pending.value!==undefined && ready.value && active.value===props.path){
    const page=pending.value
    pending.value=undefined
    await nextTick()
    play(page)
  }
},{flush:'post'})
watch(active,(path,previous)=>{
  if(previous) savedPages.set(previous,position.value.page)
  folder.value=folderOf(path)
  activeHeading.value=0
  position.value=navigate(slides.value,{page:0,cue:0},{page:savedPages.get(path)??0})
  void nextTick(()=>tabList.value?.querySelector('[aria-current=page]')?.scrollIntoView?.({block:'nearest',inline:'nearest'}))
})
watch(slides,pages=>{
  const {page,cue}=position.value
  if (page>=pages.length || cue>(pages[page]?.cues||0)) advance({page},false)
})
watch([left,right],()=>{if(editor.value && !narrow.value) void nextTick(reveal)})
watch([marked,right],()=>{outlineList.value?.querySelector('[aria-current=location]')?.scrollIntoView?.({block:'nearest'})},{flush:'post'})
function created(path:string) {
  choose(path)
  if (view.value!=='read') void nextTick(()=>writer.select(source.value.length))
}
async function importSelected(){
  const el=file.value
  if(!el?.files?.length) return
  const files=Array.from(el.files)
  el.value=''
  await importFiles(files,folder.value?folder.value+'/':'')
  dismiss()
}
function download(){
  hideMenu()
  downloadBlob(fileName(active.value),new Blob([source.value],{type:'text/markdown;charset=utf-8'}))
}
async function exportDeck(){
  hideMenu()
  if(busy.value)return
  busy.value=true
  error.value=''
  try {
    const result=await exportSlides(stem(active.value),preview.value,props.palette.theme.value.name,props.palette.scene.value)
    toast(result.filename+' · '+result.pages+' 页，双击即可放映')
  } catch(e) {error.value=e instanceof Error?e.message:String(e)}
  finally {busy.value=false}
}
async function insert(item:Choice,_mode:PickMode,placement:Placement) {
  const result=insertSnippet(source.value,item.example,placement,writer.current().start,deck.value,position.value.page)
  if(view.value==='read') view.value='split'
  await writer.apply({text:result.text,start:result.offset,end:result.offset},true,true)
  advance({page:locateSourceLine(deck.value,result.line).page},false)
  toast('已插入 · '+item.title)
}
async function motion() {
  hideMenu()
  try {
    const next=autoMotion(source.value)
    if(next===source.value) return toast('已有动效已保留，没有需要补充的设置')
    const current=position.value.page
    await writer.apply({...writer.current(),text:next})
    advance({page:current},false)
    if(view.value!=='read') gotoLine(slide.value?.line??1,false)
    toast('已为草稿补充动效，可以撤销')
  } catch(e) {error.value=e instanceof Error?e.message:String(e)}
}
async function doCommand(id:Command):Promise<void> {
  hideMenu()
  if(id==='new'||id==='quick') return popup(id)
  if(id==='open') return file.value?.click()
  if(id==='reopen') return reopen()
  if(id==='sidebar'){focus.value=false;return toggleLeft()}
  if(id==='outline'){focus.value=false;secondary.value='outline';right.value=true;if(narrow.value)left.value=false;return}
  if(id==='articles'||id==='tree'){focus.value=false;mode.value=id;left.value=true;if(narrow.value)right.value=false;return}
  if(id==='focus'){focus.value=!focus.value;return}
  if(!note.value) return
  if(isFormat(id)) return action(id)
  switch(id) {
    case 'duplicate':return popup(id)
    case 'close':return close(active.value)
    case 'cycle':return choose(tabs.value[(tabs.value.indexOf(active.value)+1)%tabs.value.length])
    case 'save':await save();return
    case 'undo':case 'redo':return undo(id==='redo')
    case 'source':return switchView(view.value==='read'?'source':'read')
    case 'copyMD':{
      const {start,end,text}=writer.current()
      await copy(start===end?text:text.slice(start,end))
      toast(status.value==='copied'?'已复制 Markdown':'请选中内容后复制')
      return
    }
    case 'find':case 'replace':{
      const selected=writer.current()
      if(view.value==='read') await begin()
      finding.value=true
      replacing.value=id==='replace'
      if(selected.start!==selected.end) needle.value=selected.text.slice(selected.start,selected.end)
      await nextTick()
      search.value?.focus()
      search.value?.select()
      find()
      return
    }
    case 'previous':case 'next':
      if(!finding.value) return doCommand('find')
      find(id==='previous'?-1:1)
      return
    case 'typewriter':
      typewriter.value=!typewriter.value
      await begin()
      reveal()
      return
    case 'zoom':case 'shrink':case 'resetZoom':
      font.value=id==='resetZoom'?16:Math.min(26,Math.max(12,font.value+(id==='zoom'?1:-1)))
  }
}
function shortcut(e:KeyboardEvent) {
  if(!props.visible || e.defaultPrevented || e.isComposing || e.keyCode===229 || document.querySelector('dialog[open]')) return
  const target=e.target as HTMLElement
  if(e.key==='Escape') {
    if(menu.value?.matches(':popover-open')) return
    if(finding.value) {finding.value=false;editor.value?.focus()}
    else if(focus.value) focus.value=false
    else dismiss()
    return
  }
  const id=command(e)
  if(target?.closest?.('input,select,textarea,[contenteditable],.md-stage [data-interactive]') &&
    target!==editor.value && !['find','next','previous','replace'].includes(id??'')) return
  if(id) {
    if((isFormat(id) || id==='undo' || id==='redo') && target!==editor.value) return
    e.preventDefault()
    void doCommand(id)
  } else if(view.value==='read' && asDeck.value && !e.ctrlKey && !e.metaKey && !e.altKey &&
    !target?.closest?.('button,a,[role=button],.md-stage [data-interactive]')){
    const direction=keyboardCommand(e.key)
    if(direction){e.preventDefault();advance(direction)}
  }
}
onMounted(()=>{window.addEventListener('resize',resize);window.addEventListener('keydown',shortcut)})
onBeforeUnmount(()=>{window.removeEventListener('resize',resize);window.removeEventListener('keydown',shortcut)})
</script>
<template>
  <div class="studio vault" :data-skin="skin" :data-opaque="opaque||undefined" :data-still="reduced||undefined"
    :class="{'v-focus':focus,'v-small':narrow,'v-slim':compact}" :style="{'--writing-size':font+'px'}">
    <button v-if="!focus && ((left&&narrow)||(right&&compact))" class="v-scrim" aria-label="收起侧栏" @click="dismiss" />
    <Files v-show="left&&!focus" :store="store" :look="look" v-model:mode="mode" v-model:folder="folder"
      @back="emit('studio')" @import="doCommand('open')" @choose="choose" @popup="popup"
      @look="look=look==='system'?'light':look==='light'?'dark':'system'" />
    <input type="file" multiple ref="file" hidden accept=".md,.markdown,.txt,text/markdown,text/plain" @change="importSelected">
    <main class="v-main" aria-label="文稿工作区">
      <header class="v-tabs">
        <button class="v-icon" :title="tooltip('sidebar')" aria-label="切换文件栏" :aria-pressed="left&&!focus" @click="doCommand('sidebar')"><PanelLeft /></button>
        <div ref="tabList" class="v-scroll-tabs" role="group" aria-label="打开的文稿">
          <div v-for="path in tabs" :key="path" :class="{'v-active-tab':path===active}">
            <button :aria-current="path===active?'page':undefined" :title="path" @click="choose(path)">
              <component :is="isDeck(path)?Presentation:FileText" /><span>{{shortName(path)}}</span>
              <i v-if="drafts.has(path)" class="v-dirty" />
            </button>
            <button class="v-icon" :title="tooltip('close')" :aria-label="'关闭 '+fileName(path)" @click="close(path)"><X /></button>
          </div>
          <button class="v-icon" aria-label="新建标签文稿" :title="tooltip('new')" @click="popup('new')"><Plus /></button>
        </div>
        <button v-if="focus" class="v-btn" @click="focus=false"><Maximize2 />退出专注</button>
        <button class="v-icon" :title="tooltip('quick')" aria-label="搜索文稿" @click="popup('quick')"><Search /></button>
        <button class="v-icon" title="大纲与双向链接" aria-label="切换大纲与双向链接" :aria-pressed="right&&!focus"
          @click="focus=false;toggleRight()"><PanelRight /></button>
      </header>
      <div v-if="note" class="v-toolbar">
        <div class="v-crumb" :title="active">
          <component :is="asDeck?Presentation:FileText" />
          <span>{{fileName(active)}}</span>
          <button class="v-icon v-star" :aria-pressed="favorites.includes(active)" aria-label="星标当前文稿"
            :title="favorites.includes(active)?'取消星标':'添加星标'" @click="star(active)"><Star /></button>
        </div>
        <div class="v-segment" aria-label="工作区视图" role="group">
          <button v-for="(item,id) in views" :key="id" :aria-label="item.label" :title="id==='source'?tooltip('source'):item.label"
            :aria-pressed="view===id" @click="switchView(id)"><component :is="item.icon"/><span>{{item.label}}</span></button>
        </div>
        <button class="v-icon" :title="tooltip('save')" aria-label="保存文稿" :disabled="working" :class="{'v-highlight':edited}" @click="save"><Save /></button>
        <button type="button" class="v-icon" title="更多操作" aria-label="更多操作" popovertarget="v-menu"><Ellipsis /></button>
        <button class="v-primary" aria-label="从当前页放映" :disabled="!slide" :title="'从第 '+(position.page+1)+' 页放映'" @click="play()">
          <Play fill="currentColor" />放映
        </button>
      </div>
      <div popover id="v-menu" class="v-menu frosted" ref="menu">
        <button @click="play(0)" :disabled="!slide"><MonitorPlay />从头放映</button>
        <button @click="exportDeck" :disabled="!slide || busy"><FileDown />导出单文件 HTML</button>
        <button @click="download"><Download />下载 Markdown</button>
        <hr>
        <button @click="doCommand('open')"><FileUp />导入文稿<kbd>{{hint('open')}}</kbd></button>
        <button @click="popup('duplicate')"><FilePlus2 />另存为<kbd>{{hint('duplicate')}}</kbd></button>
        <button @click="doCommand('reopen')"><History />重新打开<kbd>{{hint('reopen')}}</kbd></button>
        <button @click="popup('move')" :disabled="note?.fixed" :title="note?.fixed?'项目正在引用，请另存为副本':''"><FolderInput />重命名或移动</button>
        <button @click="popup('remove')" :disabled="note?.fixed || edited" :title="edited?'请先保存或放弃草稿':''"><Trash2 />移到回收站</button>
        <button v-if="edited" @click="popup('discard')"><RotateCcw />放弃草稿</button>
        <hr>
        <button @click="doCommand('find')"><Search />查找<kbd>{{hint('find')}}</kbd></button>
        <button @click="doCommand('replace')"><FilePenLine />替换<kbd>{{hint('replace')}}</kbd></button>
        <button @click="doCommand('focus')"><Maximize2 />专注模式<kbd>F8</kbd></button>
        <button @click="popup('keys')"><Keyboard />快捷键</button>
      </div>
      <div v-if="note && view!=='read'" class="v-edit-bar">
        <div class="v-format">
          <button class="v-icon" :title="tooltip('undo')" aria-label="撤销" :disabled="!history.undo.length" @click="undo()"><Undo2 /></button>
          <button class="v-icon" :title="tooltip('redo')" aria-label="重做" :disabled="!history.redo.length" @click="undo(true)"><Redo2 /></button>
          <i />
          <button v-for="(symbol,id) in formats" :key="id" class="v-icon" :title="tooltip(id)" :aria-label="tooltip(id)"
            @mousedown.prevent @click="action(id)"><component :is="symbol" /></button>
        </div>
        <button class="v-btn" @click="collection?.show('insert')" title="插入组件或布局" aria-label="插入组件或布局"><LayoutGrid /><span>插入</span></button>
        <button class="v-btn v-highlight" @click="motion" title="自动匹配动效" aria-label="自动匹配动效"><WandSparkles /><span>匹配动效</span></button>
      </div>
      <div v-if="finding&&note" class="v-find">
        <button class="v-icon" aria-label="展开替换" @click="replacing=!replacing"><component :is="replacing?ChevronDown:ChevronRight" /></button>
        <input ref="search" v-model="needle" placeholder="查找" aria-label="查找内容" @keydown.enter.prevent="find($event.shiftKey?-1:1)" />
        <small>{{matches.length?index+1:0}} / {{matches.length}}</small>
        <button class="v-icon" aria-label="查找上一个" @click="find(-1)"><ChevronUp /></button>
        <button class="v-icon" aria-label="查找下一个" @click="find(1)"><ChevronDown /></button>
        <button class="v-icon" aria-label="关闭查找" @click="finding=false;editor?.focus()"><X /></button>
        <template v-if="replacing">
          <input v-model="replacement" placeholder="替换为" aria-label="替换为" @keydown.enter.prevent="replace()" />
          <button class="v-btn" @click="replace()" :disabled="!matches.length">替换</button>
          <button class="v-btn" @click="replace(true)" :disabled="!matches.length">全部替换</button>
        </template>
      </div>
      <div v-if="diverged || error || !cached" class="v-alert" role="alert">
        <span>{{diverged?'磁盘上的文稿已改变，当前保留你的草稿。':error||'此浏览器不能暂存草稿，请及时保存或下载。'}}</span>
        <button v-if="diverged" @click="popup('duplicate')">另存为</button>
        <button v-if="diverged" @click="popup('discard')">读取磁盘版本</button>
        <button v-else-if="!ready" @click="refresh">重试</button>
        <button v-else-if="error" class="v-icon" aria-label="关闭提示" @click="error=''"><X /></button>
      </div>
      <section v-if="note" class="v-sheets" :data-view="view">
        <div v-if="view!=='read'" class="v-write">
          <textarea :key="active" ref="editor" :value="source" aria-label="编辑文稿源码" spellcheck="false" autocorrect="off" autocomplete="off"
            :class="{'v-mono':asDeck,'v-typewriter':typewriter}" placeholder="开始写作，输入 [[文稿名]] 链接到另一份文稿…"
            @beforeinput="beforeInput" @input="input" @compositionend="input" @click="caret" @keyup="caret"
            @scroll="history.scroll=editor?.scrollTop??0" />
          <button v-if="deck.issues.length" class="v-issue" @click="gotoLine(deck.issues[0].line)">
            第 {{deck.issues[0].line}} 行 · {{deck.issues[0].message}}
          </button>
        </div>
        <section v-if="view!=='source' && asDeck" class="v-preview" aria-label="幻灯片预览">
          <div v-if="slide && visible && !playing" class="v-stage" @click="clickStage">
            <SlideStage :key="revision+'-'+position.page" :slide="slide" :kit="palette.currentKit.value" :theme="palette.theme.value"
              :cue="position.cue" :pages="slides.length" :index="position.page" :scene="palette.scene.value"
              :reduced="reduced || view==='split'" @seek="advance({cue:$event})" @jump="advance({page:$event})" />
          </div>
          <div v-if="!slide" class="v-quiet">输入 Markdown 即可预览</div>
          <LiquidGlass v-if="slide" as="nav" class="v-pager" aria-label="预览导航">
            <button class="v-icon" title="上一页" aria-label="上一页" :disabled="!position.page" @click="advance('page-prev')"><ChevronLeft /></button>
            <span>{{position.page+1}} <small>/ {{slides.length}}</small></span>
            <button class="v-icon" title="下一页" aria-label="下一页" :disabled="position.page===slides.length-1" @click="advance('page-next')"><ChevronRight /></button>
            <template v-if="slide.cues">
              <i></i><button class="v-icon" aria-label="回退一步" :disabled="!position.cue" @click="advance('prev')"><ArrowLeft /></button>
              <small>{{position.cue}} / {{slide.cues}} 步</small>
              <button class="v-icon" aria-label="推进一步" :disabled="position.cue===slide.cues" @click="advance('next')"><ArrowRight /></button>
            </template>
          </LiquidGlass>
        </section>
        <article v-else-if="view!=='source'" :key="active" class="v-article" ref="reader" @click="readLink" v-html="rendered"></article>
      </section>
      <div v-else class="v-empty">
        <FileText />
        <h2>{{ready?'选择一份文稿':'正在打开文稿库'}}</h2>
        <p v-if="ready">从侧栏选择文稿，或开始写一篇新文章。</p>
        <button v-if="ready" class="v-primary" @click="popup('new')"><Plus />新建文稿</button>
      </div>
      <footer class="v-status">
        <button :title="connected?'保存到项目 md/ 文件夹':'保存在当前浏览器，清理浏览器数据前请下载'" @click="refresh">
          <RefreshCw />{{connected?'本机 md/':'浏览器本地'}}
        </button>
        <button v-if="note" :title="tooltip('save')" @click="save"><i v-if="edited" class="v-dirty" /><Check v-else />
          {{working?'保存中':edited?'未保存':'已保存'}}
        </button>
        <span class="v-spacer"></span>
        <button v-if="partner" @click="choose(partner.path)" :title="partner.path"><Link2 />{{isDeck(active)?'查看原稿':'查看课件'}}</button>
        <button v-if="typewriter" @click="typewriter=false">打字机</button>
        <span v-if="note">{{words.toLocaleString()}} 字符</span>
        <span v-if="note && asDeck">{{slides.length}} 页</span>
        <button v-if="note" title="导出单文件 HTML" aria-label="导出 HTML" :disabled="!slide||busy" @click="exportDeck"><FileDown />{{busy?'打包中':'导出 HTML'}}</button>
      </footer>
    </main>
    <aside v-if="right&&!focus" class="v-inspect" aria-label="文稿详情">
      <header class="v-inspect-tabs">
        <button :aria-pressed="secondary==='outline'" :title="tooltip('outline')" @click="secondary='outline'"><List />大纲</button>
        <button :aria-pressed="secondary==='links'" @click="secondary='links'"><Link2 />双向链接</button>
        <button v-if="compact" aria-label="收起大纲" class="v-icon" @click="dismiss"><X /></button>
      </header>
      <template v-if="secondary==='outline'">
        <h3>{{asDeck?'幻灯片':'文章标题'}}<small>{{structure.length}}</small></h3>
        <nav ref="outlineList" class="v-outline" aria-label="文稿大纲">
          <button v-for="(item,i) in structure" :key="i" :aria-current="marked===i?'location':undefined"
            :style="{'--level':item.depth-1}" :title="item.title" @click="jump(i)">
            <small>{{String(i+1).padStart(2,'0')}}</small><span>{{item.title}}</span>
          </button>
          <p v-if="!structure.length" class="v-quiet">添加标题后会出现在这里</p>
        </nav>
      </template>
      <div v-else class="v-links">
        <template v-if="partner"><h3>配对文稿</h3>
          <button @click="choose(partner.path)"><Link2 />{{shortName(partner.path)}}</button></template>
        <h3>反向链接<small>{{backlinks.length}}</small></h3>
        <button v-for="item in backlinks" :key="item.path" :title="item.path" @click="choose(item.path)">
          <ArrowLeft />{{shortName(item.path)}}
        </button>
        <p v-if="!backlinks.length" class="v-quiet">还没有文稿引用此页</p>
        <h3>当前引用<small>{{outgoing.length}}</small></h3>
        <button v-for="item in outgoing" :key="item.target" :disabled="!item.note"
          @click="item.note && choose(item.note.path)"><ArrowRight />{{item.target}}{{item.note?'':' · 未匹配'}}</button>
        <p class="v-quiet">在源码中用 [[文稿名]] 或 [[文件夹/文稿名|别名]] 创建链接。</p>
      </div>
    </aside>
    <div v-if="notice || busy" class="v-toast" role="status">{{busy?'正在打包离线放映版…':notice}}</div>
    <Dialogs ref="modal" :store="store" :folder="folder" @folder="folder=$event;mode='tree';left=true"
      @choose="choose" @created="created" @command="doCommand" />
    <Collection ref="collection" :palette="palette" @choose="insert" />
  </div>
</template>
