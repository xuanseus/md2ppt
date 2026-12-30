<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ArrowLeft, ChevronRight, FileText, FileUp, Folder, FolderOpen, FolderPlus, FolderTree, Keyboard, LibraryBig, List,
  Moon, Monitor, Plus, Presentation, RefreshCw, Search, Star, Sun, Trash2,
} from '@lucide/vue'
import { fileName, isDeck, ancestors } from './model'
import { directoryItems, shortName, type FilesView, type Popup, type Store } from './nav'
import { hint, tooltip } from './keys'

const props=defineProps<{store:Store;look:'system'|'light'|'dark'}>()
const emit=defineEmits<{popup:[id:Popup];back:[];choose:[path:string];import:[];look:[]}>()
const mode=defineModel<FilesView>('mode',{required:true})
const folder=defineModel<string>('folder',{required:true})
const {shelf,notes,active,drafts,trash,favorites,star,refresh}=props.store
const folded=ref(new Set<string>())
const entries=computed(()=>{
  if(mode.value==='tree') return directoryItems(shelf.value.folders,notes.value,folded.value,shelf.value.project)
  const data=notes.value.filter(n=>mode.value!=='stars' || favorites.value.includes(n.path))
  return data.sort((a,b)=>b.updated-a.updated).map(note=>({note,path:note.path,depth:0}))
})
function toggle(path:string) {
  if(folded.value.has(path)) {folded.value.delete(path);folder.value=path}
  else {folded.value.add(path);folder.value=''}
}
watch(active,path=>ancestors(path).forEach(p=>folded.value.delete(p)),{immediate:true})
watch(folder,path=>{if(path)[...ancestors(path),path].forEach(p=>folded.value.delete(p))})
</script>
<template>
  <aside class="v-files" aria-label="文稿导航">
    <header class="v-brand"><LibraryBig /><h1>文稿库</h1>
      <button class="v-icon" type="button" :title="tooltip('open')" aria-label="导入文稿" @click="emit('import')"><FileUp /></button>
      <button class="v-icon" type="button" title="新建文件夹" aria-label="新建文件夹" @click="emit('popup','folder')"><FolderPlus /></button>
      <button class="v-icon v-add" type="button" :title="tooltip('new')" aria-label="新建文稿" @click="emit('popup','new')"><Plus /></button>
    </header>
    <button class="v-search" :title="tooltip('quick')" aria-label="快速打开" @click="emit('popup','quick')">
      <Search />搜索文稿或内容<kbd>{{hint('quick')}}</kbd>
    </button>
    <div class="v-files-switch" aria-label="文稿视图" role="group">
      <button :aria-pressed="mode==='tree'" :title="tooltip('tree')" @click="mode='tree'"><FolderTree />文件树</button>
      <button :aria-pressed="mode==='articles'" :title="tooltip('articles')" @click="mode='articles'"><List />列表</button>
      <button :aria-pressed="mode==='stars'" @click="mode='stars'"><Star />星标</button>
    </div>
    <div class="v-list-head">
      <button type="button" :title="folder?'回到文稿根目录':'全部文稿'" @click="folder=''; mode='tree'">
        {{mode==='stars'?'星标文稿':mode==='articles'?'最近修改':folder||'全部文稿'}}
      </button>
      <small>{{mode==='stars'?entries.length:notes.length}}</small>
      <button type="button" class="v-icon" title="刷新文稿库" aria-label="刷新文稿库" @click="refresh"><RefreshCw /></button>
    </div>
    <nav class="v-tree" aria-label="文稿列表">
      <div v-for="entry in entries" :key="entry.path" class="v-file" :class="{'v-current':entry.note && active===entry.path}"
        :style="{'--depth':entry.depth}">
        <button v-if="!entry.note" :aria-expanded="!folded.has(entry.path)" :class="{'v-folder-selected':folder===entry.path}"
          :title="entry.path" @click="toggle(entry.path)">
          <ChevronRight /><component :is="folded.has(entry.path)?Folder:FolderOpen" /><span>{{fileName(entry.path)}}</span>
        </button>
        <template v-else>
          <button :aria-current="active===entry.path?'page':undefined" :title="entry.path" :aria-label="entry.path"
            @click="emit('choose',entry.path)">
            <component :is="isDeck(entry.path)?Presentation:FileText" />
            <span>{{shortName(entry.path)}}<small v-if="mode!=='tree'">{{entry.path}}</small></span>
            <i v-if="drafts.has(entry.path)" class="v-dirty" title="未保存" />
          </button>
          <button class="v-icon v-star" :aria-pressed="favorites.includes(entry.path)" :aria-label="'星标 '+entry.path"
            :title="favorites.includes(entry.path)?'取消星标':'添加星标'" @click="star(entry.path)"><Star /></button>
        </template>
      </div>
      <p v-if="!entries.length" class="v-quiet">{{mode==='stars'?'点文稿旁的星标收藏常用内容':'还没有文稿'}}</p>
    </nav>
    <footer>
      <button type="button" @click="emit('popup','trash')"><Trash2 />回收站<small v-if="trash.length">{{trash.length}}</small></button>
      <button type="button" title="键盘快捷键" aria-label="键盘快捷键" class="v-icon" @click="emit('popup','keys')"><Keyboard /></button>
      <button type="button" aria-label="切换界面外观" :title="'界面外观 · '+({light:'浅色',dark:'深色',system:'跟随系统'}[look])"
        class="v-icon" @click="emit('look')"><component :is="look==='light'?Sun:look==='dark'?Moon:Monitor" /></button>
    </footer>
    <button class="v-studio-link" @click="emit('back')"><ArrowLeft />组件中心<span>MD2PPT</span></button>
  </aside>
</template>
